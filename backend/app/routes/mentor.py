from datetime import date, datetime, timedelta
from collections import Counter
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from ..extensions import db
from ..models import (
    Referral, Onboarding, Certificate, WorkflowEvent,
    WeeklyCheckin, MentorTask, User,
)
from ..utils.auth import role_required, current_user

bp = Blueprint("mentor", __name__)


# -------- Scoring engine --------
ACTIVE_STATES = {"ACTIVE", "EXTENSION_REQUESTED"}
ONBOARDING_STATES = {
    "JOINING_PENDING", "NWID_PENDING", "NWID_CREATED", "ASK_GENE_RAISED",
    "EMAIL_PROVISIONED", "NDA_PENDING", "NDA_SIGNED", "ACK_PENDING", "READY",
}
PENDING_ACCEPT_STATES = {"NDA_PENDING", "ACK_PENDING"}
NEAR_COMPLETION_DAYS = 14


def _band(score: float):
    """Return (label, color) for a 0..100 score."""
    if score >= 75:
        return "Healthy", "success"
    if score >= 50:
        return "Moderate", "warning"
    return "Low", "error"


def _risk_band(score: float):
    """Risk is inverted - higher score means lower risk."""
    if score >= 75:
        return "Low", "success"
    if score >= 50:
        return "Medium", "warning"
    return "High", "error"


def _readiness_band(score: float):
    if score >= 75:
        return "High", "success"
    if score >= 50:
        return "Medium", "warning"
    return "Low", "error"


def _weeks_in_range(start: date, end: date) -> int:
    if not start or not end:
        return 0
    return max(1, ((end - start).days + 6) // 7)


def compute_scores(ref: Referral):
    """Return scoring dict for a referral.

    Components (each 0..100):
    - attendance       : weekly check-ins logged vs expected (capped to today)
    - task_completion  : completed tasks / total tasks
    - mentor_feedback  : avg rating from check-ins (1..5 -> 0..100)
    - sla_adherence    : 1 - (breached / events)
    - communication    : check-ins where the intern logged an update
    """
    today = date.today()
    start = ref.tentative_start_date
    end = ref.extension_date or ref.tentative_end_date

    # Attendance from check-ins
    checkins = WeeklyCheckin.query.filter_by(referral_id=ref.id).all()
    expected_weeks = 0
    if start:
        elapsed_end = min(today, end or today)
        if elapsed_end >= start:
            expected_weeks = max(1, ((elapsed_end - start).days // 7) + 1)
    attendance = 100.0 if expected_weeks == 0 else min(100.0, (len(checkins) / expected_weeks) * 100)

    # Task completion
    tasks = MentorTask.query.filter_by(referral_id=ref.id).all()
    if tasks:
        done = sum(1 for t in tasks if t.status == "COMPLETED")
        task_completion = (done / len(tasks)) * 100
    else:
        task_completion = 0.0 if ref.status in ACTIVE_STATES else 100.0

    # Mentor feedback rating
    rated = [c.rating for c in checkins if c.rating]
    mentor_feedback = (sum(rated) / len(rated)) * 20 if rated else 60.0  # neutral default

    # SLA adherence (events for this referral)
    events = WorkflowEvent.query.filter_by(referral_id=ref.id).all()
    breached = sum(1 for e in events if e.sla_breached)
    sla_adherence = 100.0 if not events else max(0.0, (1 - breached / len(events)) * 100)

    # Communication: percentage of check-ins with intern_update
    if checkins:
        with_update = sum(1 for c in checkins if (c.intern_update or "").strip())
        communication = (with_update / len(checkins)) * 100
    else:
        communication = 50.0  # neutral if no data yet

    # Composite indicators
    engagement_score = round(0.4 * attendance + 0.4 * communication + 0.2 * mentor_feedback, 1)
    readiness_score = round(0.5 * task_completion + 0.3 * mentor_feedback + 0.2 * attendance, 1)
    # Risk = inverse composite of breaches + low engagement
    risk_health = round(0.5 * sla_adherence + 0.3 * attendance + 0.2 * task_completion, 1)

    eng_label, eng_color = _band(engagement_score)
    ready_label, ready_color = _readiness_band(readiness_score)
    risk_label, risk_color = _risk_band(risk_health)

    overall_health = round((engagement_score + readiness_score + risk_health) / 3, 1)

    return {
        "components": {
            "attendance": round(attendance, 1),
            "task_completion": round(task_completion, 1),
            "mentor_feedback": round(mentor_feedback, 1),
            "sla_adherence": round(sla_adherence, 1),
            "communication": round(communication, 1),
        },
        "engagement": {"score": engagement_score, "label": eng_label, "color": eng_color},
        "readiness": {"score": readiness_score, "label": ready_label, "color": ready_color},
        "risk": {"score": risk_health, "label": risk_label, "color": risk_color},
        "overall_health": overall_health,
    }


# -------- Endpoints --------
@bp.route("/dashboard", methods=["GET"])
@jwt_required()
@role_required("mentor")
def dashboard():
    user = current_user()
    refs = Referral.query.filter_by(mentor_id=user.id).all()
    today = date.today()

    total_interns = len(refs)
    active = [r for r in refs if r.status in ACTIVE_STATES]
    pending_acceptance = [r for r in refs if r.status in PENDING_ACCEPT_STATES]
    near_completion = [
        r for r in refs
        if r.status in ACTIVE_STATES
        and (r.extension_date or r.tentative_end_date)
        and 0 <= ((r.extension_date or r.tentative_end_date) - today).days <= NEAR_COMPLETION_DAYS
    ]
    cert_requests = [r for r in refs if r.status in ("CERT_REQUESTED",)]

    # Distribution buckets
    bucket_map = {
        "In Progress": 0, "Pending Acceptance": 0, "On Boarding": 0, "Completed": 0,
    }
    for r in refs:
        if r.status in ACTIVE_STATES:
            bucket_map["In Progress"] += 1
        elif r.status in PENDING_ACCEPT_STATES:
            bucket_map["Pending Acceptance"] += 1
        elif r.status in ONBOARDING_STATES:
            bucket_map["On Boarding"] += 1
        elif r.status in ("COMPLETED", "CERT_REQUESTED", "CERT_ISSUED"):
            bucket_map["Completed"] += 1

    # Upcoming milestones (next 30 days)
    milestones = []
    for r in refs:
        cand_name = r.candidate.full_name if r.candidate else "Intern"
        if r.tentative_start_date and r.tentative_start_date >= today and (r.tentative_start_date - today).days <= 30:
            milestones.append({
                "title": "Internship Start",
                "subtitle": cand_name,
                "due": r.tentative_start_date.isoformat(),
                "referral_id": r.id,
                "type": "start",
            })
        if r.status in ACTIVE_STATES:
            end = r.extension_date or r.tentative_end_date
            if end and 0 <= (end - today).days <= 30:
                milestones.append({
                    "title": "Internship Completion",
                    "subtitle": cand_name,
                    "due": end.isoformat(),
                    "referral_id": r.id,
                    "type": "end",
                })
        if r.status in PENDING_ACCEPT_STATES:
            milestones.append({
                "title": "Acceptance Gates Pending",
                "subtitle": cand_name,
                "due": today.isoformat(),
                "referral_id": r.id,
                "type": "acceptance",
            })
    milestones.sort(key=lambda m: m["due"])

    # SLA alerts (any breached event under this mentor's referrals)
    sla_alerts = []
    for r in refs:
        breached = WorkflowEvent.query.filter_by(referral_id=r.id, sla_breached=True).all()
        for e in breached[:3]:
            sla_alerts.append({
                "referral_id": r.id,
                "candidate": r.candidate.full_name if r.candidate else "Intern",
                "state_to": e.state_to,
                "note": e.note,
                "created_at": e.created_at.isoformat() if e.created_at else None,
                "level": "high",
            })
    # Add pending acceptance as a soft alert
    for r in pending_acceptance:
        sla_alerts.append({
            "referral_id": r.id,
            "candidate": r.candidate.full_name if r.candidate else "Intern",
            "state_to": r.status,
            "note": "Acceptance gates pending",
            "created_at": None,
            "level": "medium",
        })

    return jsonify({
        "kpis": {
            "total_interns": total_interns,
            "active_interns": len(active),
            "pending_acceptance": len(pending_acceptance),
            "near_completion": len(near_completion),
            "certificate_requests": len(cert_requests),
        },
        "interns_by_status": bucket_map,
        "upcoming_milestones": milestones[:10],
        "sla_alerts": sla_alerts[:10],
    })


@bp.route("/interns", methods=["GET"])
@jwt_required()
@role_required("mentor")
def list_interns():
    user = current_user()
    refs = Referral.query.filter_by(mentor_id=user.id).order_by(Referral.created_at.desc()).all()
    out = []
    for r in refs:
        scores = compute_scores(r)
        cand = r.candidate
        out.append({
            "referral_id": r.id,
            "candidate_name": cand.full_name if cand else "",
            "candidate_email": cand.email if cand else "",
            "candidate_id": cand.id if cand else None,
            "college": cand.college_name if cand else "",
            "project": (r.project_details or "")[:140],
            "status": r.status,
            "start_date": r.tentative_start_date.isoformat() if r.tentative_start_date else None,
            "end_date": (r.extension_date or r.tentative_end_date).isoformat() if (r.extension_date or r.tentative_end_date) else None,
            "engagement": scores["engagement"],
            "readiness": scores["readiness"],
            "risk": scores["risk"],
            "overall_health": scores["overall_health"],
        })
    return jsonify(out)


@bp.route("/interns/<int:rid>", methods=["GET"])
@jwt_required()
@role_required("mentor")
def intern_detail(rid):
    user = current_user()
    ref = Referral.query.get(rid)
    if not ref or ref.mentor_id != user.id:
        return jsonify({"error": "not found"}), 404
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    cert = Certificate.query.filter_by(referral_id=rid).first()
    scores = compute_scores(ref)
    tasks = [t.to_dict() for t in MentorTask.query.filter_by(referral_id=rid).order_by(MentorTask.created_at.desc()).all()]
    checkins = [c.to_dict() for c in WeeklyCheckin.query.filter_by(referral_id=rid).order_by(WeeklyCheckin.week_no.asc()).all()]
    return jsonify({
        "referral": ref.to_dict(),
        "onboarding": ob.to_dict() if ob else None,
        "certificate": cert.to_dict() if cert else None,
        "scores": scores,
        "tasks": tasks,
        "checkins": checkins,
    })
