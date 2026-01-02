from datetime import datetime
from ..extensions import db


class Note(db.Model):
    """Note model representing a single note in the system"""

    __tablename__ = "notes"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, default="Untitled")
    content = db.Column(db.Text, nullable=False, default="")
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )
    is_archived = db.Column(db.Boolean, nullable=False, default=False)
    tags = db.Column(db.String(500), nullable=False, default="")  # Comma-separated tags

    def __repr__(self):
        return f"<Note {self.id}: {self.title}>"

    def to_dict(self):
        """Convert note to dictionary for JSON responses"""
        return {
            "id": self.id,
            "title": self.title,
            "content": self.content,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "is_archived": self.is_archived,
            "tags": (
                [tag.strip() for tag in self.tags.split(",") if tag.strip()]
                if self.tags
                else []
            ),
        }
