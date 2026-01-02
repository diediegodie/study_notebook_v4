from typing import List, Optional
from ..models.note import Note
from ..extensions import db
from sqlalchemy import or_


class NoteRepository:
    """Repository for Note data access operations"""

    @staticmethod
    def get_by_id(note_id: int) -> Optional[Note]:
        """Get a note by its ID"""
        return Note.query.get(note_id)

    @staticmethod
    def get_all(include_archived: bool = False) -> List[Note]:
        """Get all notes, optionally including archived ones"""
        query = Note.query
        if not include_archived:
            query = query.filter_by(is_archived=False)
        return query.order_by(Note.updated_at.desc()).all()

    @staticmethod
    def create(title: str, content: str = "", tags: str = "") -> Note:
        """Create a new note"""
        note = Note(title=title, content=content, tags=tags)
        db.session.add(note)
        db.session.commit()
        return note

    @staticmethod
    def update(note_id: int, **kwargs) -> Optional[Note]:
        """Update a note"""
        note = Note.query.get(note_id)
        if note:
            for key, value in kwargs.items():
                if hasattr(note, key):
                    setattr(note, key, value)
            db.session.commit()
        return note

    @staticmethod
    def delete(note_id: int) -> bool:
        """Delete a note"""
        note = Note.query.get(note_id)
        if note:
            db.session.delete(note)
            db.session.commit()
            return True
        return False

    @staticmethod
    def search(query: str) -> List[Note]:
        """Search notes by title or content"""
        return (
            Note.query.filter(
                or_(
                    Note.title.ilike(f"%{query}%"),
                    Note.content.ilike(f"%{query}%"),
                    Note.tags.ilike(f"%{query}%"),
                )
            )
            .filter_by(is_archived=False)
            .order_by(Note.updated_at.desc())
            .all()
        )
