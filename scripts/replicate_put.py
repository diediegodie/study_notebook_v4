import sys
import os

# Ensure project root is on PYTHONPATH so imports work when run from scripts/
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import create_app

app = create_app()

with app.test_client() as c:
    # Adjust note ID and payload as needed
    note_id = 9
    payload = {
        "title": "Replicate PUT test",
        "content": "from replicate script",
        "tags": ["debug"],
    }
    print("Sending PUT to /api/notes/{}".format(note_id))
    res = c.put(f"/api/notes/{note_id}", json=payload)
    print("Status:", res.status_code)
    try:
        print("Response JSON:", res.get_json())
    except Exception:
        print("Response data:", res.data)
