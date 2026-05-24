import time
import json
from flask import current_app
from .aws_clients import get_cloudwatch_logs

_sequence_token = None
_stream_ensured = False


def _ensure_stream():
    global _stream_ensured
    if _stream_ensured:
        return
    cfg = current_app.config
    try:
        client = get_cloudwatch_logs()
        try:
            client.create_log_group(logGroupName=cfg["CLOUDWATCH_LOG_GROUP"])
        except client.exceptions.ResourceAlreadyExistsException:
            pass
        try:
            client.create_log_stream(
                logGroupName=cfg["CLOUDWATCH_LOG_GROUP"],
                logStreamName=cfg["CLOUDWATCH_LOG_STREAM"],
            )
        except client.exceptions.ResourceAlreadyExistsException:
            pass
        _stream_ensured = True
    except Exception as e:
        current_app.logger.warning(f"CloudWatch ensure_stream failed: {e}")


def log_event(level: str, message: str, payload: dict = None):
    cfg = current_app.config
    try:
        _ensure_stream()
        client = get_cloudwatch_logs()
        body = {"level": level, "msg": message, "payload": payload or {}}
        client.put_log_events(
            logGroupName=cfg["CLOUDWATCH_LOG_GROUP"],
            logStreamName=cfg["CLOUDWATCH_LOG_STREAM"],
            logEvents=[{"timestamp": int(time.time() * 1000), "message": json.dumps(body)}],
        )
    except Exception as e:
        current_app.logger.info(f"[cw-fallback] {level} {message} {payload} ({e})")
