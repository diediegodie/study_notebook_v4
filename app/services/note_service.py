from typing import List, Dict, Optional
from ..repositories.note_repository import NoteRepository


class NoteService:
    """Service layer for note business logic"""

    @staticmethod
    def create_note(
        title: str, content: str = "", tags: Optional[List[str]] = None
    ) -> Dict:
        """Create a new note with validation"""
        # Business logic validation
        if not title or not title.strip():
            title = "Untitled"

        if len(title) > 200:
            title = title[:200]

        # Normalize tags similar to update behavior: accept None, list, or comma-separated string
        if tags is None:
            tags_str = ""
        elif isinstance(tags, list):
            tags_str = ",".join(tags) if tags else ""
        else:
            tags_str = str(tags) or ""
        if len(tags_str) > 500:
            tags_str = tags_str[:500]

        note = NoteRepository.create(title.strip(), content, tags_str)
        return note.to_dict()

    @staticmethod
    def get_note(note_id: int) -> Optional[Dict]:
        """Get a note by ID"""
        note = NoteRepository.get_by_id(note_id)
        return note.to_dict() if note else None

    @staticmethod
    def get_all_notes(include_archived: bool = False) -> List[Dict]:
        """Get all notes"""
        notes = NoteRepository.get_all(include_archived)
        return [note.to_dict() for note in notes]

    @staticmethod
    def update_note(note_id: int, **kwargs) -> Optional[Dict]:
        """Update a note with validation"""
        # Only allow updating specific fields from incoming payload to avoid
        # accidental assignment to protected model attributes (e.g., id)
        allowed_fields = {"title", "content", "tags", "is_archived"}
        filtered = {k: v for k, v in kwargs.items() if k in allowed_fields}

        # If no allowed fields present, return current note (no-op)
        if not filtered:
            note = NoteRepository.get_by_id(note_id)
            return note.to_dict() if note else None

        # Business logic validation
        if "title" in filtered and filtered["title"]:
            filtered["title"] = filtered["title"].strip()
            if len(filtered["title"]) > 200:
                filtered["title"] = filtered["title"][:200]

        # Normalize tags whether it's a list, string, or empty value
        if "tags" in filtered:
            val = filtered["tags"]
            # Normalize None -> empty, list -> joined string, string -> use as-is
            if val is None:
                tags_str = ""
            elif isinstance(val, list):
                tags_str = ",".join(val) if val else ""
            else:
                tags_str = str(val) or ""
            if len(tags_str) > 500:
                tags_str = tags_str[:500]
            filtered["tags"] = tags_str

        note = NoteRepository.update(note_id, **filtered)
        return note.to_dict() if note else None

    @staticmethod
    def delete_note(note_id: int) -> bool:
        """Delete a note"""
        return NoteRepository.delete(note_id)

    @staticmethod
    def search_notes(query: str) -> List[Dict]:
        """Search notes"""
        if not query or not query.strip():
            return []

        notes = NoteRepository.search(query.strip())
        return [note.to_dict() for note in notes]

    @staticmethod
    def archive_note(note_id: int) -> Optional[Dict]:
        """Archive a note"""
        return NoteService.update_note(note_id, is_archived=True)
