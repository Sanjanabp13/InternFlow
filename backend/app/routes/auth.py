from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from ..models import User
from ..extensions import db

bp = Blueprint("auth", __name__)


@bp.route("/sso", methods=["POST"])
def sso():
    data = request.get_json() or {}
    user_id = data.get("user_id")
    if user_id:
        user = User.query.get(int(user_id))
    else:
        role = data.get("role")
        user = User.query.filter_by(role=role).first()
    if not user:
        return jsonify({"error": "user not found"}), 404
    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role, "name": user.name})
    return jsonify({"token": token, "user": user.to_dict()})


@bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    uid = get_jwt_identity()
    user = User.query.get(int(uid))
    if not user:
        return jsonify({"error": "not found"}), 404
    return jsonify(user.to_dict())


@bp.route("/users", methods=["GET"])
def list_users():
    role = request.args.get("role")
    q = User.query
    if role:
        q = q.filter_by(role=role)
    return jsonify([u.to_dict() for u in q.all()])
