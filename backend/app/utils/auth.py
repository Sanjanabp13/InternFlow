from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt
from ..models import User


def role_required(*allowed_roles):
    def deco(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            role = claims.get("role")
            if role not in allowed_roles:
                return jsonify({"error": "forbidden", "needed": list(allowed_roles), "have": role}), 403
            return fn(*args, **kwargs)
        return wrapper
    return deco


def current_user():
    from flask_jwt_extended import get_jwt_identity
    uid = get_jwt_identity()
    if uid is None:
        return None
    return User.query.get(int(uid))
