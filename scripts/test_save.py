import sys
import traceback

# Ensure project root on path
sys.path.insert(0, ".")

from app import create_app
from app.services.note_service import NoteService


def run():
    app = create_app()
    with app.app_context():
        try:
            print("Creating test note...")
            note = NoteService.create_note(
                title="Test Save",
                content="Testing auto-save",
                tags=["test", "autosave"],
            )
            print("Created note:", note)

            note_id = note.get("id")
            print("Updating test note...")
            updated = NoteService.update_note(
                note_id, content="Updated content from diagnostic script"
            )
            print("Updated note:", updated)

            print(
                "Diagnostic complete. Latest note updated_at:",
                updated.get("updated_at"),
            )
        except Exception as e:
            print("Diagnostic failed:")
            traceback.print_exc()


if __name__ == "__main__":
    run()
