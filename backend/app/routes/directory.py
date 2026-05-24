from flask import Blueprint, request, jsonify
from ..models import User

bp = Blueprint("directory", __name__)


@bp.route("/mentors", methods=["GET"])
def mentors():
    """Return mentors eligible to mentor interns (G4 and above per policy)."""
    eligible_grades = {"G4", "G5", "G6", "G7", "G8", "G9", "G10"}
    users = User.query.filter_by(role="mentor").all()
    out = [u.to_dict() for u in users if (u.grade or "").upper() in eligible_grades]
    return jsonify(out)


@bp.route("/referrers", methods=["GET"])
def referrers():
    users = User.query.filter_by(role="referrer").all()
    return jsonify([u.to_dict() for u in users])


@bp.route("/hr", methods=["GET"])
def hr():
    users = User.query.filter_by(role="hr").all()
    return jsonify([u.to_dict() for u in users])
