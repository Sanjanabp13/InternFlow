import json
from datetime import datetime, date
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from ..models import Referral, Candidate, User, AuditLog
from ..services.bedrock_service import parse_resume, check_eligibility
from ..services.s3_service import upload_bytes
from ..services.resume_extract import extract_resume_text
from ..services.workflow_engine import transition
from ..services.email_service import send_email
from ..services.cloudwatch_service import log_event
from ..utils.auth import role_required, current_user

bp = Blueprint("referrals", __name__)


def _to_date(s):
    if not s:
        return None
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except Exception:
        return None


@bp.route("", methods=["POST"])
@jwt_required()
def create_or_update():
    user = current_user()
    if user.role not in ("referrer", "hr"):
        return jsonify({"error": "forbidden"}), 403
    data = request.get_json() or {}
    cand_data = data.get("candidate", {})
    referral_id = data.get("id")

    if referral_id:
        ref = Referral.query.get(int(referral_id))
        if not ref:
            return jsonify({"error": "not found"}), 404
        cand = ref.candidate
    else:
        cand = Candidate()
        db.session.add(cand)
        ref = Referral(candidate=cand, referrer_id=user.id, mentor_id=user.id)
        db.session.add(ref)

    cand.full_name = cand_data.get("full_name", cand.full_name)
    cand.email = cand_data.get("email", cand.email)
    cand.mobile = cand_data.get("mobile", cand.mobile)
    cand.college_name = cand_data.get("college_name", cand.college_name)
    cand.degree = cand_data.get("degree", cand.degree)
    cand.specialization = cand_data.get("specialization", cand.specialization)
    cand.year_of_pursuing = cand_data.get("year_of_pursuing", cand.year_of_pursuing)
    cand.percentage_or_cgpa = cand_data.get("percentage_or_cgpa", cand.percentage_or_cgpa)
    cand.current_location = cand_data.get("current_location", cand.current_location)
    cand.skills = cand_data.get("skills", cand.skills)
    if cand_data.get("resume_s3_key"):
        cand.resume_s3_key = cand_data["resume_s3_key"]
    if cand_data.get("parsed_payload_json"):
        cand.parsed_payload_json = cand_data["parsed_payload_json"]

    ref.ready_unpaid = data.get("ready_unpaid", ref.ready_unpaid)
    ref.ready_inperson = data.get("ready_inperson", ref.ready_inperson)
    ref.expected_joining_location = data.get("expected_joining_location", ref.expected_joining_location)
    ref.resume_attached = data.get("resume_attached", ref.resume_attached)
    ref.college_permission_cert = data.get("college_permission_cert", ref.college_permission_cert)
    ref.relationship_with_candidate = data.get("relationship_with_candidate", ref.relationship_with_candidate)
    ref.relationship_note = data.get("relationship_note", ref.relationship_note)
    ref.duration_months = data.get("duration_months", ref.duration_months)
    ref.tentative_start_date = _to_date(data.get("tentative_start_date")) or ref.tentative_start_date
    ref.tentative_end_date = _to_date(data.get("tentative_end_date")) or ref.tentative_end_date
    ref.project_details = data.get("project_details", ref.project_details)
    ref.additional_comments = data.get("additional_comments", ref.additional_comments)
    ref.referrer_signature = data.get("referrer_signature", ref.referrer_signature)
    ref.declaration_date = _to_date(data.get("declaration_date")) or ref.declaration_date
    ref.requires_hex_network = data.get("requires_hex_network", ref.requires_hex_network)

    if data.get("referrer_id"):
        ref.referrer_id = int(data["referrer_id"])
    if data.get("mentor_id"):
        ref.mentor_id = int(data["mentor_id"])

    db.session.commit()
    log_event("INFO", "Referral upserted", {"referral_id": ref.id, "actor_id": user.id})
    return jsonify(ref.to_dict())


@bp.route("/<int:rid>/submit", methods=["POST"])
@jwt_required()
def submit(rid):
    user = current_user()
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "not found"}), 404
    # Hard validations per Mavericks Internship Policy
    errors = []
    if not ref.ready_unpaid:
        errors.append("Candidate must consent to UNPAID internship")
    if not ref.ready_inperson:
        errors.append("Candidate must consent to IN-PERSON internship")
    if not ref.duration_months or not (1 <= int(ref.duration_months) <= 6):
        errors.append("Duration must be between 1 and 6 months")
    if not ref.mentor_id:
        errors.append("Mentor is mandatory")
    else:
        mentor = User.query.get(ref.mentor_id)
        eligible = {"G4", "G5", "G6", "G7", "G8", "G9", "G10"}
        if not mentor or (mentor.grade or "").upper() not in eligible:
            errors.append("Mentor must be G4 grade or above")
    if not ref.expected_joining_location:
        errors.append("Expected joining location is required")
    if not ref.candidate or not ref.candidate.full_name or not ref.candidate.email:
        errors.append("Candidate name and email are required")
    if errors:
        return jsonify({"error": "validation_failed", "errors": errors}), 400

    transition(rid, "SUBMITTED", user.id, user.role, "Referral submitted")
    # Trigger AI eligibility check
    cand = ref.candidate
    payload = {
        "full_name": cand.full_name,
        "email": cand.email,
        "college_name": cand.college_name,
        "degree": cand.degree,
        "specialization": cand.specialization,
        "year_of_pursuing": cand.year_of_pursuing,
        "percentage_or_cgpa": cand.percentage_or_cgpa,
        "skills": cand.skills,
    }
    mentor = User.query.get(ref.mentor_id)
    elig = check_eligibility(payload, mentor.grade if mentor else "G4", ref.duration_months or 0)
    ref.ai_eligibility_status = elig.get("status", "WARN")
    ref.ai_eligibility_reasons = json.dumps(elig)

    # Duplicate detection (simple email match)
    dup = Candidate.query.filter(Candidate.email == cand.email, Candidate.id != cand.id).count()
    ref.ai_duplicate_score = 1.0 if dup > 0 else 0.0
    db.session.commit()

    transition(rid, "AI_PARSED", user.id, user.role, f"AI eligibility: {ref.ai_eligibility_status}")
    transition(rid, "HR_REVIEW", user.id, user.role, "Awaiting HR review")

    # Trigger email template 1 (referral form share - simulated)
    referrer = User.query.get(ref.referrer_id)
    send_email(1, rid, {"referrer_name": referrer.name if referrer else "Referrer"},
               [referrer.email if referrer else "referrer@hexaware.com"], event="REFERRAL_SUBMITTED")
    return jsonify(ref.to_dict())


@bp.route("/<int:rid>/hr-decision", methods=["POST"])
@jwt_required()
@role_required("hr")
def hr_decision(rid):
    user = current_user()
    data = request.get_json() or {}
    decision = data.get("decision")  # approve / reject
    note = data.get("note", "")
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "not found"}), 404
    if decision == "approve":
        transition(rid, "JOINING_PENDING", user.id, user.role, note or "HR approved")
        mentor = User.query.get(ref.mentor_id)
        cand = ref.candidate
        send_email(2, rid, {
            "candidate_name": cand.full_name,
            "nda_deadline": (ref.tentative_start_date.isoformat() if ref.tentative_start_date else "TBD"),
            "mentor_name": mentor.name if mentor else "",
            "mentor_email": mentor.email if mentor else "",
        }, [cand.email], event="HR_APPROVED")
    elif decision == "reject":
        transition(rid, "REJECTED", user.id, user.role, note or "HR rejected")
    else:
        return jsonify({"error": "invalid decision"}), 400
    return jsonify(ref.to_dict())


@bp.route("/<int:rid>", methods=["GET"])
@jwt_required()
def get_one(rid):
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "not found"}), 404
    return jsonify(ref.to_dict())


@bp.route("", methods=["GET"])
@jwt_required()
def list_all():
    user = current_user()
    q = Referral.query
    if user.role == "referrer":
        q = q.filter_by(referrer_id=user.id)
    elif user.role == "mentor":
        q = q.filter_by(mentor_id=user.id)
    status = request.args.get("status")
    if status:
        q = q.filter_by(status=status)
    items = [r.to_dict() for r in q.order_by(Referral.updated_at.desc()).all()]
    return jsonify(items)


@bp.route("/parse-resume", methods=["POST"])
@jwt_required()
def parse_resume_endpoint():
    f = request.files.get("resume")
    if not f:
        return jsonify({"error": "no file"}), 400
    raw = f.read()
    key = upload_bytes("resumes", f.filename, raw, f.mimetype or "application/pdf")
    text = extract_resume_text(f.filename, raw)
    parsed = parse_resume(text) if text else {}
    return jsonify({"resume_s3_key": key, "parsed": parsed, "text_excerpt": (text or "")[:600]})


@bp.route("/<int:rid>/extension", methods=["POST"])
@jwt_required()
def request_extension(rid):
    user = current_user()
    data = request.get_json() or {}
    new_end = _to_date(data.get("new_end_date"))
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "not found"}), 404
    if ref.status != "ACTIVE":
        return jsonify({"error": "extension only allowed for ACTIVE internships"}), 400
    if not new_end:
        return jsonify({"error": "new_end_date required"}), 400
    # Enforce <=6 months total
    if ref.tentative_start_date:
        delta_days = (new_end - ref.tentative_start_date).days
        if delta_days > 31 * 6:
            return jsonify({"error": "Total internship duration cannot exceed 6 months"}), 400
    ref.extension_date = new_end
    transition(rid, "EXTENSION_REQUESTED", user.id, user.role, f"Extension to {new_end.isoformat()}")
    return jsonify(ref.to_dict())


@bp.route("/<int:rid>/discontinue", methods=["POST"])
@jwt_required()
def discontinue(rid):
    user = current_user()
    data = request.get_json() or {}
    note = data.get("reason", "")
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "not found"}), 404
    transition(rid, "DISCONTINUED", user.id, user.role, note, force=True)
    return jsonify(ref.to_dict())
