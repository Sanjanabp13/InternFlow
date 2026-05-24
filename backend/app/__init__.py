from flask import Flask
from flask_cors import CORS
from .config import Config
from .extensions import db, jwt
import os


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)
    db.init_app(app)
    jwt.init_app(app)

    from .routes.auth import bp as auth_bp
    from .routes.referrals import bp as referrals_bp
    from .routes.onboarding import bp as onboarding_bp
    from .routes.workflow import bp as workflow_bp
    from .routes.certificates import bp as certificates_bp
    from .routes.ai import bp as ai_bp
    from .routes.dashboard import bp as dashboard_bp
    from .routes.directory import bp as directory_bp
    from .routes.mentor import bp as mentor_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(referrals_bp, url_prefix="/api/referrals")
    app.register_blueprint(onboarding_bp, url_prefix="/api/onboarding")
    app.register_blueprint(workflow_bp, url_prefix="/api/workflow")
    app.register_blueprint(certificates_bp, url_prefix="/api/certificates")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(directory_bp, url_prefix="/api/directory")
    app.register_blueprint(mentor_bp, url_prefix="/api/mentor")

    with app.app_context():
        db.create_all()
        from .seed import seed_if_empty, seed_mentor_demo
        seed_if_empty()
        seed_mentor_demo()

    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "Intern Flow API"}

    return app
