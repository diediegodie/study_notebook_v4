import os
import sys
import pytest

# Ensure repository root is on sys.path so tests can import `app` package
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from app import create_app


@pytest.fixture
def app():
    """Provide a Flask app instance for tests that expect an `app` fixture.

    This mirrors the behavior when running the bundled bootstrap script directly.
    """
    app = create_app()
    return app
