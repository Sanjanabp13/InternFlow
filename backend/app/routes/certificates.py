from datetime import datetime
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required
from io import BytesIO
from ..extensions import db
from ..models import Certificate, Referral
from ..services.workflow_engine import transition
from ..services.email_service import send_email
from ..services.s3_service import upload_bytes, download_bytes
from ..services.pdf_service import generate_completion_certificate
from ..utils.auth import current_user

bp = Blueprint("certificates", __name__)


def _date(s):
    if not s:
        return None
    try:
        return datetime.strptime(s, "%Y-%m-%d").date()
    except Exception:
        return None


@bp.route("/<int:rid>/request", methods=["POST"])
@jwt_required()
def request_cert(rid):
    user = current_user()
    if user.role not in ("mentor", "referrer", "hr"):
        return jsonify({"error": "forbidden"}), 403
    data = request.get_json() or {}
    ref = Referral.query.get(rid)
    if not ref:
        return jsonify({"error": "referral not found"}), 404

    cert = Certificate.query.filter_by(referral_id=rid).first()
    if not cert:
        cert = Certificate(referral_id=rid)
        db.session.add(cert)
    cert.requested_by_user_id = user.id
    cert.full_name = data.get("full_name") or (ref.candidate.full_name if ref.candidate else "")
    cert.year_of_pursuing = data.get("year_of_pursuing")
    cert.degree = data.get("degree") or (ref.candidate.degree if ref.candidate else "")
    cert.specialization = data.get("specialization") or (ref.candidate.specialization if ref.candidate else "")
    cert.college = data.get("college") or (ref.candidate.college_name if ref.candidate else "")
    cert.college_location = data.get("college_location")
    cert.certificate_type = data.get("certificate_type", "Project")
    cert.project_name = data.get("project_name") or (ref.project_details or "")[:200]
    cert.project_duration = data.get("project_duration") or f"{ref.duration_months} months"
    cert.project_start_date = _date(data.get("project_start_date")) or ref.tentative_start_date
    cert.project_end_date = _date(data.get("project_end_date")) or ref.tentative_end_date
    cert.registration_no = data.get("registration_no")
    cert.phone_no = data.get("phone_no") or (ref.candidate.mobile if ref.candidate else "")
    cert.project_guide_mentor = data.get("project_guide_mentor") or (ref.mentor.name if ref.mentor else "")
    cert.mentor_designation = data.get("mentor_designation", "Project Guide")
    db.session.commit()
    transition(rid, "CERT_REQUESTED", user.id, user.role, "Certificate requested", force=True)
    # Email template 15 (cert application form)
    send_email(15, rid, {"candidate_name": cert.full_name}, [ref.candidate.email], event="CERT_REQUESTED")
    return jsonify(cert.to_dict())


@bp.route("/<int:rid>/issue", methods=["POST"])
@jwt_required()
def issue_cert(rid):
    user = current_user()
    if user.role != "hr":
        return jsonify({"error": "forbidden"}), 403
    cert = Certificate.query.filter_by(referral_id=rid).first()
    if not cert:
        return jsonify({"error": "request first"}), 400
    payload = cert.to_dict()
    payload["certificate_id"] = f"{cert.id:06d}"
    payload["issue_date"] = datetime.utcnow().strftime("%d-%b-%Y")
    pdf_bytes = generate_completion_certificate(payload)
    key = upload_bytes("certificates", f"Cert_{rid}.pdf", pdf_bytes, "application/pdf")
    cert.pdf_s3_key = key
    cert.issued_at = datetime.utcnow()
    cert.shared = True
    db.session.commit()
    transition(rid, "CERT_ISSUED", user.id, user.role, "Certificate issued", force=True)
    ref = Referral.query.get(rid)
    send_email(16, rid, {"candidate_name": cert.full_name}, [ref.candidate.email], event="CERT_ISSUED")
    return jsonify(cert.to_dict())


@bp.route("/<int:rid>", methods=["GET"])
@jwt_required()
def get_cert(rid):
    cert = Certificate.query.filter_by(referral_id=rid).first()
    if not cert:
        return jsonify(None)
    return jsonify(cert.to_dict())


@bp.route("/<int:rid>/pdf", methods=["GET"])
@jwt_required()
def get_cert_pdf(rid):
    cert = Certificate.query.filter_by(referral_id=rid).first()
    if not cert or not cert.pdf_s3_key:
        return jsonify({"error": "no PDF"}), 404
    data = download_bytes(cert.pdf_s3_key)
    return send_file(BytesIO(data), mimetype="application/pdf", as_attachment=False,
                     download_name=f"Certificate_{rid}.pdf")


@bp.route("/<int:rid>/nda-pdf", methods=["GET"])
@jwt_required()
def get_nda_pdf(rid):
    from ..models import Onboarding
    ob = Onboarding.query.filter_by(referral_id=rid).first()
    if not ob or not ob.nda_pdf_s3_key:
        return jsonify({"error": "no NDA PDF"}), 404
    data = download_bytes(ob.nda_pdf_s3_key)
    return send_file(BytesIO(data), mimetype="application/pdf", as_attachment=False,
                     download_name=f"NDA_{rid}.pdf")
