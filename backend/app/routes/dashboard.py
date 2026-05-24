from collections import Counter
from datetime import datetime
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from ..extensions import db
from ..models import Referral, WorkflowEvent, Onboarding, Certificate
from ..utils.auth import current_user

bp = Blueprint("dashboard", __name__)


@bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    user = current_user()
    q = Referral.query
    if user.role == "referrer":
        q = q.filter_by(referrer_id=user.id)
    elif user.role == "mentor":
        q = q.filter_by(mentor_id=user.id)
    refs = q.all()
    by_status = Counter(r.status for r in refs)
    breached = WorkflowEvent.query.filter_by(sla_breached=True).count()
    pending_nwid = Referral.query.filter_by(status="NWID_PENDING").count()
    pending_email = Referral.query.filter_by(status="ASK_GENE_RAISED").count()
    active = Referral.query.filter_by(status="ACTIVE").count()
    completed = Referral.query.filter_by(status="COMPLETED").count() + Referral.query.filter_by(status="CERT_ISSUED").count()
    return jsonify({
        "total": len(refs),
        "by_status": dict(by_status),
        "sla_breaches": breached,
        "pending_nwid": pending_nwid,
        "pending_email_provisioning": pending_email,
        "active": active,
        "completed": completed,
    })


@bp.route("/tracker", methods=["GET"])
@jwt_required()
def tracker():
    """Returns HR-style tracker rows mirroring the Excel sheet columns."""
    user = current_user()
    q = Referral.query
    if user.role == "referrer":
        q = q.filter_by(referrer_id=user.id)
    elif user.role == "mentor":
        q = q.filter_by(mentor_id=user.id)
    rows = []
    for i, ref in enumerate(q.order_by(Referral.created_at).all(), start=1):
        ob = Onboarding.query.filter_by(referral_id=ref.id).first()
        cert = Certificate.query.filter_by(referral_id=ref.id).first()
        cand = ref.candidate
        mentor = ref.mentor
        referrer = ref.referrer
        rows.append({
            "s_no": i,
            "referral_id": ref.id,
            "name": cand.full_name if cand else "",
            "personal_email": cand.email if cand else "",
            "college_name": cand.college_name if cand else "",
            "phone_no": cand.mobile if cand else "",
            "start_date": ref.tentative_start_date.isoformat() if ref.tentative_start_date else "",
            "end_date": ref.tentative_end_date.isoformat() if ref.tentative_end_date else "",
            "extension_date": ref.extension_date.isoformat() if ref.extension_date else "",
            "mentor_name": mentor.name if mentor else "",
            "non_worker_id": (ob.non_worker_id if ob else "") or "",
            "email_id_created": "Yes" if (ob and ob.email_created) else "No",
            "hexaware_email": (ob.hexaware_email if ob else "") or "",
            "email_deactivation_date": (ob.email_deactivation_date.isoformat() if ob and ob.email_deactivation_date else ""),
            "email_deactivation_status": "Yes" if (ob and ob.deactivation_status) else "No",
            "laptop_issued": "Yes" if (ob and ob.laptop_issued) else "No",
            "certificate_shared": "Yes" if (cert and cert.shared) else "No",
            "referral_name": referrer.name if referrer else "",
            "status": ref.status,
            "ai_eligibility": ref.ai_eligibility_status,
        })
    return jsonify(rows)
