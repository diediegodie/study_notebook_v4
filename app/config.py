import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Base configuration"""

    SECRET_KEY = os.environ.get("SECRET_KEY")
    if not SECRET_KEY:
        raise ValueError(
            "SECRET_KEY environment variable is required. "
            "Set it before running the application in production."
        )
    
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URI") or "sqlite:///notebook.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # App settings
    APP_NAME = "Bloco de Notas Tunado"
    APP_VERSION = "v4.0.0"
