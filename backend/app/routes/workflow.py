from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from ..models import WorkflowEvent, EmailLog, AuditLog
from ..services.workflow_engine import check_sla_breaches

bp = Blueprint("workflow", __name__)


@bp.route("/timeline/<int:rid>", methods=["GET"])
@jwt_required()
def timeline(rid):
    events = WorkflowEvent.query.filter_by(referral_id=rid).order_by(WorkflowEvent.created_at).all()
    emails = EmailLog.query.filter_by(referral_id=rid).order_by(EmailLog.sent_at).all()
    return jsonify({
        "events": [e.to_dict() for e in events],
        "emails": [e.to_dict() for e in emails],
    })


@bp.route("/audit/<int:rid>", methods=["GET"])
@jwt_required()
def audit(rid):
    logs = AuditLog.query.filter_by(entity_type="Referral", entity_id=rid).order_by(AuditLog.timestamp).all()
    return jsonify([l.to_dict() for l in logs])


@bp.route("/check-sla", methods=["POST"])
@jwt_required()
def check_sla():
    n = check_sla_breaches()
    return jsonify({"updated": n})
