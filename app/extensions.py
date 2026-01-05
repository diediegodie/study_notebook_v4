# Flask extensions initialization
from flask_sqlalchemy import SQLAlchemy

# Flask-Migrate is optional for local runs — make the import tolerant if the package
# is not installed. In production, install flask-migrate and set up migrations.
try:
    from flask_migrate import Migrate
except Exception:
    Migrate = None

db = SQLAlchemy()
migrate = Migrate() if Migrate else None
