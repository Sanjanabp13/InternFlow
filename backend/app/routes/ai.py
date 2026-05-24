from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from ..services.bedrock_service import draft_email, chatbot_reply
from ..templates.emails import list_templates, render_email

bp = Blueprint("ai", __name__)


@bp.route("/email-draft", methods=["POST"])
@jwt_required()
def email_draft():
    data = request.get_json() or {}
    event = data.get("event", "general update")
    context = data.get("context", {})
    return jsonify({"draft": draft_email(event, context)})


@bp.route("/chat", methods=["POST"])
@jwt_required()
def chat():
    data = request.get_json() or {}
    q = data.get("question", "")
    if not q.strip():
        return jsonify({"answer": "Please ask a question."})
    return jsonify({"answer": chatbot_reply(q)})


@bp.route("/templates", methods=["GET"])
@jwt_required()
def templates():
    return jsonify(list_templates())


@bp.route("/render-template", methods=["POST"])
@jwt_required()
def render_tpl():
    data = request.get_json() or {}
    tid = int(data.get("template_id"))
    ctx = data.get("context", {})
    return jsonify(render_email(tid, ctx))
