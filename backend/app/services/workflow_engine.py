from datetime import datetime, timedelta
from ..extensions import db
from ..models import Referral, WorkflowEvent, AuditLog
from .cloudwatch_service import log_event


SLA_HOURS = {
    "NWID_PENDING": 24,            # Non-Worker ID <= 1 business day
    "ASK_GENE_RAISED": 14 * 24,    # Email provisioning <= 14 days (2 weeks per policy)
    "NDA_PENDING": 24,             # NDA target turnaround
    "DEACTIVATION_PENDING": 24,    # AD deactivation <= 24 hrs post end
}


VALID_TRANSITIONS = {
    "DRAFT": {"SUBMITTED"},
    "SUBMITTED": {"AI_PARSED", "REJECTED"},
    "AI_PARSED": {"HR_REVIEW", "REJECTED"},
    "HR_REVIEW": {"JOINING_PENDING", "REJECTED"},
    "JOINING_PENDING": {"NWID_PENDING"},
    "NWID_PENDING": {"NWID_CREATED"},
    "NWID_CREATED": {"ASK_GENE_RAISED"},
    "ASK_GENE_RAISED": {"EMAIL_PROVISIONED"},
    "EMAIL_PROVISIONED": {"NDA_PENDING"},
    "NDA_PENDING": {"NDA_SIGNED"},
    "NDA_SIGNED": {"ACK_PENDING"},
    "ACK_PENDING": {"READY"},
    "READY": {"ACTIVE"},
    "ACTIVE": {"EXTENSION_REQUESTED", "DISCONTINUED", "COMPLETED"},
    "EXTENSION_REQUESTED": {"ACTIVE", "COMPLETED"},
    "DISCONTINUED": set(),
    "COMPLETED": {"CERT_REQUESTED"},
    "CERT_REQUESTED": {"CERT_ISSUED"},
    "CERT_ISSUED": set(),
    "REJECTED": set(),
}


def can_transition(from_state: str, to_state: str) -> bool:
    return to_state in VALID_TRANSITIONS.get(from_state, set())


def transition(referral_id: int, to_state: str, actor_id: int, actor_role: str, note: str = "", force: bool = False):
    ref = Referral.query.get(referral_id)
    if not ref:
        raise ValueError("Referral not found")
    from_state = ref.status
    if not force and not can_transition(from_state, to_state):
        raise ValueError(f"Invalid transition {from_state} -> {to_state}")

    sla_due = None
    if to_state in SLA_HOURS:
        sla_due = datetime.utcnow() + timedelta(hours=SLA_HOURS[to_state])

    ref.status = to_state
    ev = WorkflowEvent(
        referral_id=referral_id,
        state_from=from_state,
        state_to=to_state,
        actor_id=actor_id,
        actor_role=actor_role,
        sla_due_at=sla_due,
        note=note,
    )
    audit = AuditLog(
        actor_id=actor_id,
        actor_role=actor_role,
        action=f"TRANSITION {from_state} -> {to_state}",
        entity_type="Referral",
        entity_id=referral_id,
        details=note,
    )
    db.session.add(ev)
    db.session.add(audit)
    db.session.commit()
    log_event("INFO", f"Workflow {from_state} -> {to_state}", {
        "referral_id": referral_id,
        "actor_id": actor_id,
        "actor_role": actor_role,
    })
    return ev


def check_sla_breaches():
    now = datetime.utcnow()
    pending = WorkflowEvent.query.filter(
        WorkflowEvent.sla_due_at != None,
        WorkflowEvent.sla_breached == False,
    ).all()
    updated = 0
    for ev in pending:
        ref = Referral.query.get(ev.referral_id)
        if not ref:
            continue
        if ref.status != ev.state_to:
            continue  # state already advanced
        if ev.sla_due_at < now:
            ev.sla_breached = True
            updated += 1
    if updated:
        db.session.commit()
    return updated
