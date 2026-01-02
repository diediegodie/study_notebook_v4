from flask import Blueprint

auth_bp = Blueprint("auth", __name__)


# Placeholder for auth routes
@auth_bp.route("/login")
def login():
    return "Login page (to be implemented)"
