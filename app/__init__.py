from flask import Flask
from .config import Config
from .extensions import db, migrate


def create_app(config_class=Config):
    """Application factory"""
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    if migrate:
        migrate.init_app(app, db)

    # Register blueprints
    from .blueprints.notes import notes_bp
    from .blueprints.auth import auth_bp

    app.register_blueprint(notes_bp)
    app.register_blueprint(auth_bp)

    # Ensure database tables exist in development if migrations have not been run
    try:
        with app.app_context():
            from sqlalchemy import inspect

            inspector = inspect(db.engine)
            if not inspector.has_table('notes'):
                # Create tables (safe fallback for development)
                db.create_all()
    except Exception:
        # If anything goes wrong here, don't prevent app startup
        pass

    # Note: Do not call `db.create_all()` here in production.
    # Migrations via Flask-Migrate/Alembic should manage schema changes.
    return app
