import json
from datetime import datetime
from flask import current_app
from ..extensions import db
from ..models import EmailLog
from ..templates.emails import render_email
from .cloudwatch_service import log_event


def send_email(template_id: int, referral_id: int, context: dict, recipients: list, cc: list = None, event: str = ""):
    rendered = render_email(template_id, context)
    log = EmailLog(
        template_id=template_id,
        template_name=rendered["name"],
        recipients=json.dumps(recipients),
        cc=json.dumps(cc or []),
        subject=rendered["subject"],
        body=rendered["body"],
        referral_id=referral_id,
        triggered_event=event,
        sent_at=datetime.utcnow(),
        status="SENT",
    )
    db.session.add(log)
    db.session.commit()
    log_event("INFO", f"Email sent: T{template_id} {rendered['name']}", {
        "recipients": recipients,
        "referral_id": referral_id,
        "event": event,
    })
    return log
