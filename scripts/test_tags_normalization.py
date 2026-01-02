import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import create_app
from app.services.note_service import NoteService

app = create_app()

with app.app_context():
    cases = [
        (None, "case_none"),
        ("", "case_empty_string"),
        ([], "case_empty_list"),
        (["python", "flask"], "case_list"),
        ("python,flask", "case_comma_string"),
    ]

    for tags, name in cases:
        print("---", name)
        # create a temp note then update it to test normalization via update
        note = NoteService.create_note("Test " + name, "content", tags)
        nid = note["id"]
        print("created:", note)
        updated = NoteService.update_note(nid, tags=tags)
        print("updated:", updated)
        # cleanup
        NoteService.delete_note(nid)

    print("Done")
