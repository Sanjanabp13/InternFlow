import json
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from ..extensions import db
from ..models import Onboarding, Referral, User, AuditLog
from ..services.workflow_engine import transition
from ..services.email_service import send_email
from ..services.s3_service import upload_bytes
from ..services.pdf_service import generate_nda_pdf
from ..utils.auth import current_user, role_required

bp = Blueprint("onboarding", __name__)


def _date(s):
    if not s:
        return None
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except Exception:
        return None


@bp.route("/<int:rid>", methods=["GET"])
@jwt_required()
def get_onboarding(rid):
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify(None)
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>", methods=["POST"])
@jwt_required()
def upsert_onboarding(rid):
    user = current_user()
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "referral not found"}), 404
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        ob = Onboarding(referral_id=rid)
        db.session.add(ob)
    if ob.joining_form_locked and user.role != "hr":
        return jsonify({"error": "Joining form is locked. Contact HR."}), 403

    data = request.get_json() or {}
    for f in [
        "first_name", "last_name", "blood_group", "marital_status",
        "place_of_birth", "father_name", "gender", "physical_disablement",
        "permanent_address", "correspondence_address",
        "emergency_contact_name", "emergency_contact_relation",
        "emergency_contact_address", "emergency_contact_phone",
        "pan_card_no", "passport_no", "passport_city", "passport_state",
        "other_information", "candidate_signature",
    ]:
        if f in data:
            setattr(ob, f, data[f])

    ob.date_of_birth = _date(data.get("date_of_birth")) or ob.date_of_birth
    ob.marriage_date = _date(data.get("marriage_date")) or ob.marriage_date
    ob.passport_issue_date = _date(data.get("passport_issue_date")) or ob.passport_issue_date
    ob.passport_exp_date = _date(data.get("passport_exp_date")) or ob.passport_exp_date
    ob.candidate_signed_date = _date(data.get("candidate_signed_date")) or ob.candidate_signed_date

    if "qualifications" in data:
        ob.qualifications_json = json.dumps(data["qualifications"])
    if "employment_history" in data:
        ob.employment_history_json = json.dumps(data["employment_history"])

    db.session.commit()
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/lock", methods=["POST"])
@jwt_required()
@role_required("hr")
def lock_joining(rid):
    user = current_user()
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    if not ob.pan_card_no:
        return jsonify({"error": "PAN card number is mandatory before locking"}), 400
    ob.joining_form_locked = True
    db.session.commit()

    transition(rid, "NWID_PENDING", user.id, user.role, "Joining form locked by HR")
    # Trigger Email Template 3 (HR -> Prasanna for NWID)
    ref = Referral.query.get(rid)
    mentor = User.query.get(ref.mentor_id)
    send_email(3, rid, {
        "candidate_name": ref.candidate.full_name,
        "start_date": ref.tentative_start_date.isoformat() if ref.tentative_start_date else "",
        "end_date": ref.tentative_end_date.isoformat() if ref.tentative_end_date else "",
        "mentor_name": mentor.name if mentor else "",
        "mentor_department": (mentor.department or "") if mentor else "",
        "joining_location": ref.expected_joining_location or "Chennai",
    }, ["prasanna@hexaware.com"], event="JOINING_LOCKED")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/nwid", methods=["POST"])
@jwt_required()
@role_required("hr")
def create_nwid(rid):
    user = current_user()
    data = request.get_json() or {}
    nwid = data.get("non_worker_id")
    if not nwid:
        return jsonify({"error": "non_worker_id required"}), 400
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    ob.non_worker_id = nwid
    db.session.commit()
    transition(rid, "NWID_CREATED", user.id, user.role, f"NWID {nwid} created")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/ask-gene", methods=["POST"])
@jwt_required()
@role_required("hr")
def raise_ask_gene(rid):
    user = current_user()
    data = request.get_json() or {}
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    ob.ask_gene_ticket_id = data.get("ticket_id") or f"AG-{rid:06d}"
    db.session.commit()
    transition(rid, "ASK_GENE_RAISED", user.id, user.role, f"Ask Gene ticket {ob.ask_gene_ticket_id}")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/email-provisioned", methods=["POST"])
@jwt_required()
@role_required("hr")
def email_provisioned(rid):
    user = current_user()
    data = request.get_json() or {}
    hex_email = data.get("hexaware_email")
    if not hex_email:
        return jsonify({"error": "hexaware_email required"}), 400
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    ob.hexaware_email = hex_email
    ob.email_created = True
    ob.laptop_issued = bool(data.get("laptop_issued", ob.laptop_issued))
    db.session.commit()
    transition(rid, "EMAIL_PROVISIONED", user.id, user.role, f"Hex email: {hex_email}")
    ref = Referral.query.get(rid)
    mentor = User.query.get(ref.mentor_id)
    cand = ref.candidate
    # Email template 9 - candidate credentials
    send_email(9, rid, {
        "candidate_name": cand.full_name,
        "non_worker_id": ob.non_worker_id,
        "hexaware_email": hex_email,
    }, [cand.email], event="EMAIL_PROVISIONED")
    # Email template 10 - mentor with intern hex email
    send_email(10, rid, {
        "mentor_name": mentor.name if mentor else "",
        "candidate_name": cand.full_name,
        "hexaware_email": hex_email,
        "college_name": cand.college_name or "",
        "candidate_mobile": cand.mobile or "",
        "start_date": ref.tentative_start_date.isoformat() if ref.tentative_start_date else "",
        "end_date": ref.tentative_end_date.isoformat() if ref.tentative_end_date else "",
    }, [mentor.email if mentor else "mentor@hexaware.com"], event="EMAIL_PROVISIONED")
    transition(rid, "NDA_PENDING", user.id, user.role, "Awaiting NDA acceptance")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/nda/accept", methods=["POST"])
@jwt_required()
def accept_nda(rid):
    user = current_user()
    data = request.get_json() or {}
    sig_name = data.get("signature_name")
    if not sig_name:
        return jsonify({"error": "signature_name required"}), 400
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    ob.nda_signature_name = sig_name
    ob.nda_signature_ip = request.headers.get("X-Forwarded-For", request.remote_addr or "")
    ob.nda_accepted_at = datetime.utcnow()
    pdf = generate_nda_pdf({
        "signature_name": sig_name,
        "signature_ip": ob.nda_signature_ip,
        "signed_at": ob.nda_accepted_at.isoformat(),
    })
    key = upload_bytes("nda", f"NDA_{rid}.pdf", pdf, "application/pdf")
    ob.nda_pdf_s3_key = key
    db.session.commit()
    transition(rid, "NDA_SIGNED", user.id, user.role, "NDA accepted")
    transition(rid, "ACK_PENDING", user.id, user.role, "Awaiting CoC/AUP/Privacy acks")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/acknowledge", methods=["POST"])
@jwt_required()
def acknowledge(rid):
    user = current_user()
    data = request.get_json() or {}
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    if data.get("coc"):
        ob.coc_accepted_at = datetime.utcnow()
    if data.get("aup"):
        ob.aup_accepted_at = datetime.utcnow()
    if data.get("privacy"):
        ob.privacy_accepted_at = datetime.utcnow()
    db.session.commit()
    if ob.coc_accepted_at and ob.aup_accepted_at and ob.privacy_accepted_at and ob.nda_accepted_at:
        ob.documentation_complete_at = datetime.utcnow()
        db.session.commit()
        ref = Referral.query.get(rid)
        mentor = User.query.get(ref.mentor_id)
        referrer = User.query.get(ref.referrer_id)
        cand = ref.candidate
        send_email(5, rid, {
            "candidate_name": cand.full_name,
            "mentor_name": mentor.name if mentor else "",
            "referrer_name": referrer.name if referrer else "",
        }, [cand.email, mentor.email if mentor else "", referrer.email if referrer else ""], event="DOC_COMPLETE")
        send_email(7, rid, {
            "candidate_name": cand.full_name,
            "joining_location": ref.expected_joining_location or "Chennai",
            "start_date": ref.tentative_start_date.isoformat() if ref.tentative_start_date else "",
            "end_date": ref.tentative_end_date.isoformat() if ref.tentative_end_date else "",
        }, ["admin@hexaware.com", "vaithee@hexaware.com"], event="DOC_COMPLETE")
        send_email(8, rid, {
            "candidate_name": cand.full_name,
            "candidate_email": cand.email,
            "degree": cand.degree or "",
            "college_name": cand.college_name or "",
            "joining_location": ref.expected_joining_location or "Chennai",
            "candidate_mobile": cand.mobile or "",
            "duration_months": ref.duration_months,
            "start_date": ref.tentative_start_date.isoformat() if ref.tentative_start_date else "",
            "end_date": ref.tentative_end_date.isoformat() if ref.tentative_end_date else "",
            "mentor_name": mentor.name if mentor else "",
            "mentor_email": mentor.email if mentor else "",
        }, [cand.email], event="DOC_COMPLETE")
        send_email(11, rid, {
            "candidate_name": cand.full_name,
            "mentor_name": mentor.name if mentor else "",
            "mentor_email": mentor.email if mentor else "",
        }, [cand.email], event="DOC_COMPLETE")
        send_email(12, rid, {
            "mentor_name": mentor.name if mentor else "",
            "candidate_name": cand.full_name,
        }, [mentor.email if mentor else ""], event="DOC_COMPLETE")
        transition(rid, "READY", user.id, user.role, "All acknowledgements complete")
    return jsonify(ob.to_dict())


@bp.route("/<int:rid>/start", methods=["POST"])
@jwt_required()
def start_internship(rid):
    user = current_user()
    if user.role not in ("hr", "mentor"):
        return jsonify({"error": "forbidden"}), 403
    transition(rid, "ACTIVE", user.id, user.role, "Internship started")
    return jsonify({"status": "ACTIVE"})


@bp.route("/<int:rid>/complete", methods=["POST"])
@jwt_required()
def complete_internship(rid):
    user = current_user()
    if user.role not in ("hr", "mentor"):
        return jsonify({"error": "forbidden"}), 403
    transition(rid, "COMPLETED", user.id, user.role, "Internship completed", force=True)
    return jsonify({"status": "COMPLETED"})


@bp.route("/<int:rid>/deactivate", methods=["POST"])
@jwt_required()
@role_required("hr")
def deactivate(rid):
    user = current_user()
    data = request.get_json() or {}
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob:
        return jsonify({"error": "not found"}), 404
    ob.deactivation_status = True
    ob.email_deactivation_date = _date(data.get("date")) or datetime.utcnow().date()
    db.session.commit()
    ref = Referral.query.get(rid)
    cand = ref.candidate
    send_email(14, rid, {
        "candidate_name": cand.full_name,
        "non_worker_id": ob.non_worker_id,
        "hexaware_email": ob.hexaware_email,
        "deactivation_date": ob.email_deactivation_date.isoformat(),
    }, ["minjal@hexaware.com"], event="DEACTIVATION")
    return jsonify(ob.to_dict())
