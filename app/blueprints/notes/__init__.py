from flask import Blueprint, render_template, jsonify, request, current_app
from ...services.note_service import NoteService

notes_bp = Blueprint("notes", __name__)


@notes_bp.route("/")
def index():
    """Homepage - Single page application"""
    return render_template("index.html")


@notes_bp.route("/notes/new")
def new_note():
    """New note page"""
    return render_template("notes/edit.html")


@notes_bp.route("/notes/<int:note_id>/edit")
def edit_note(note_id):
    """Edit note page"""
    note = NoteService.get_note(note_id)
    if not note:
        # Redirect to new note if not found
        return render_template("notes/edit.html")
    return render_template("notes/edit.html", note=note, note_id=note_id)


# API routes
@notes_bp.route("/api/notes", methods=["GET"])
def get_notes():
    """Get all notes"""
    include_archived = request.args.get("include_archived", "false").lower() == "true"
    notes = NoteService.get_all_notes(include_archived)
    return jsonify(notes)


@notes_bp.route("/api/notes", methods=["POST"])
def create_note():
    """Create a new note"""
    data = request.get_json()

    # Log incoming payload for debugging
    current_app.logger.debug("create_note incoming payload: %s", data)

    if not data:
        return jsonify({"error": "No data provided"}), 400

    title = data.get("title", "Untitled")
    content = data.get("content", "")
    tags = data.get("tags", [])

    note = NoteService.create_note(title, content, tags)
    return jsonify(note), 201


@notes_bp.route("/api/notes/<int:note_id>", methods=["GET"])
def get_note(note_id):
    """Get a specific note"""
    note = NoteService.get_note(note_id)

    if not note:
        return jsonify({"error": "Note not found"}), 404

    return jsonify(note)


@notes_bp.route("/api/notes/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    """Update a note"""
    data = request.get_json()
    # Log incoming payload for debugging
    current_app.logger.debug("update_note incoming payload for %s: %s", note_id, data)

    # Debugging: incoming payload is logged; removed file dump to avoid leaving temp files

    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        note = NoteService.update_note(note_id, **data)
    except Exception as e:
        # Log exception server-side and return JSON error for easier debugging
        current_app.logger.exception("Error updating note %s", note_id)
        return jsonify({"error": "Internal server error", "details": str(e)}), 500

    if not note:
        return jsonify({"error": "Note not found"}), 404

    return jsonify(note)


@notes_bp.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    """Delete a note"""
    success = NoteService.delete_note(note_id)

    if not success:
        return jsonify({"error": "Note not found"}), 404

    return jsonify({"message": "Note deleted"}), 200


@notes_bp.route("/api/notes/search", methods=["GET"])
def search_notes():
    """Search notes"""
    query = request.args.get("q", "")

    if not query:
        return jsonify([])

    notes = NoteService.search_notes(query)
    return jsonify(notes)


@notes_bp.route("/api/notes/<int:note_id>/archive", methods=["POST"])
def archive_note(note_id):
    """Archive a note"""
    note = NoteService.archive_note(note_id)

    if not note:
        return jsonify({"error": "Note not found"}), 404

    return jsonify(note)
