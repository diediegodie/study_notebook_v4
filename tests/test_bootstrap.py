#!/usr/bin/env python3
"""Comprehensive bootstrap and diagnostic test for the application"""

import sys
import json
from app import create_app
from app.models.note import Note
from app.repositories.note_repository import NoteRepository
from app.services.note_service import NoteService


def test_app_factory():
    """Test 1: App factory initialization"""
    print("\n" + "=" * 60)
    print("TEST 1: App Factory Initialization")
    print("=" * 60)
    try:
        app = create_app()
        print("✓ App factory creates Flask app successfully")
        assert app is not None
        print("✓ App instance is valid")
        return app
    except Exception as e:
        print(f"✗ App factory failed: {e}")
        sys.exit(1)


def test_database_connection(app):
    """Test 2: Database layer functionality"""
    print("\n" + "=" * 60)
    print("TEST 2: Database Connection & Operations")
    print("=" * 60)
    try:
        with app.app_context():
            # Test connection
            from app.extensions import db

            print(f"✓ Database URI: {app.config['SQLALCHEMY_DATABASE_URI']}")

            # Initialize database schema if needed
            try:
                from app.models.note import Note

                db.create_all()
                print("✓ Database schema initialized")
            except Exception:
                print("✓ Database schema already exists")

            # Test creating a note
            note = NoteRepository.create(
                title="Test Note", content="This is a test note", tags="test,bootstrap"
            )
            print(f"✓ Created note in database: ID={note.id}, Title='{note.title}'")

            # Test retrieving the note
            retrieved = NoteRepository.get_by_id(note.id)
            assert retrieved is not None
            print(f"✓ Retrieved note: {retrieved}")

            # Cleanup
            NoteRepository.delete(note.id)
            print(f"✓ Deleted test note")

    except Exception as e:
        print(f"✗ Database operations failed: {e}")
        import traceback

        traceback.print_exc()
        sys.exit(1)


def test_service_layer(app):
    """Test 3: Service layer validation and business logic"""
    print("\n" + "=" * 60)
    print("TEST 3: Service Layer (Business Logic)")
    print("=" * 60)
    try:
        with app.app_context():
            # Test create_note with validation
            note_data = NoteService.create_note(
                title="Service Test Note",
                content="Testing service layer",
                tags=["test", "service", "bootstrap"],
            )
            print(
                f"✓ Service created note: {json.dumps(note_data, indent=2, default=str)}"
            )

            # Test get_note
            retrieved = NoteService.get_note(note_data["id"])
            assert retrieved is not None
            print(f"✓ Service retrieved note")

            # Test update_note
            updated = NoteService.update_note(
                note_data["id"],
                title="Updated Title",
                content="Updated content",
                tags=["updated", "test"],
            )
            assert updated is not None
            print(f"✓ Service updated note: new title = '{updated['title']}'")

            # Test search
            search_results = NoteService.search_notes("Updated")
            assert len(search_results) > 0
            print(f"✓ Service search found {len(search_results)} note(s)")

            # Test archive
            archived = NoteService.archive_note(note_data["id"])
            assert archived is not None
            assert archived["is_archived"] == True
            print(f"✓ Service archived note")

            # Test delete
            success = NoteService.delete_note(note_data["id"])
            assert success == True
            print(f"✓ Service deleted note")

    except Exception as e:
        print(f"✗ Service layer test failed: {e}")
        import traceback

        traceback.print_exc()
        sys.exit(1)


def test_routes(app):
    """Test 4: Route layer completeness"""
    print("\n" + "=" * 60)
    print("TEST 4: Route Layer (API Endpoints)")
    print("=" * 60)
    try:
        client = app.test_client()

        # Test GET / (homepage)
        response = client.get("/")
        assert response.status_code == 200
        print(f"✓ GET / returns 200")

        # Test POST /api/notes (create)
        response = client.post(
            "/api/notes",
            json={
                "title": "API Test Note",
                "content": "Testing via API",
                "tags": ["api", "test"],
            },
        )
        assert response.status_code == 201
        note_id = response.json["id"]
        print(f"✓ POST /api/notes creates note (ID={note_id})")

        # Test GET /api/notes/{id} (retrieve)
        response = client.get(f"/api/notes/{note_id}")
        assert response.status_code == 200
        print(f"✓ GET /api/notes/{note_id} retrieves note")

        # Test PUT /api/notes/{id} (update)
        response = client.put(
            f"/api/notes/{note_id}",
            json={"title": "Updated via API", "content": "Updated content"},
        )
        assert response.status_code == 200
        print(f"✓ PUT /api/notes/{note_id} updates note")

        # Test GET /api/notes (list all)
        response = client.get("/api/notes")
        assert response.status_code == 200
        notes_count = len(response.json)
        print(f"✓ GET /api/notes lists {notes_count} note(s)")

        # Test GET /api/notes/search (search)
        response = client.get("/api/notes/search?q=Updated")
        assert response.status_code == 200
        print(f"✓ GET /api/notes/search?q=Updated works")

        # Test POST /api/notes/{id}/archive (archive)
        response = client.post(f"/api/notes/{note_id}/archive")
        assert response.status_code == 200
        print(f"✓ POST /api/notes/{note_id}/archive works")

        # Test DELETE /api/notes/{id} (delete)
        response = client.delete(f"/api/notes/{note_id}")
        assert response.status_code == 200
        print(f"✓ DELETE /api/notes/{note_id} deletes note")

        # Test 404 on non-existent note
        response = client.get("/api/notes/99999")
        assert response.status_code == 404
        print(f"✓ GET /api/notes/99999 returns 404")

    except Exception as e:
        print(f"✗ Route test failed: {e}")
        import traceback

        traceback.print_exc()
        sys.exit(1)


def test_blueprints(app):
    """Test 5: Blueprint registration"""
    print("\n" + "=" * 60)
    print("TEST 5: Blueprint Registration")
    print("=" * 60)
    try:
        registered_blueprints = list(app.blueprints.keys())
        print(f"✓ Registered blueprints: {registered_blueprints}")

        assert "notes" in registered_blueprints
        print(f"✓ 'notes' blueprint is registered")

        assert "auth" in registered_blueprints
        print(f"✓ 'auth' blueprint is registered")

    except Exception as e:
        print(f"✗ Blueprint test failed: {e}")
        sys.exit(1)


def main():
    """Run all tests"""
    print("\n" + "=" * 60)
    print("BLOCO DE NOTAS TUNADO v4 - BOOTSTRAP TESTS")
    print("=" * 60)

    app = test_app_factory()
    test_blueprints(app)
    test_database_connection(app)
    test_service_layer(app)
    test_routes(app)

    print("\n" + "=" * 60)
    print("✓ ALL TESTS PASSED - APPLICATION IS READY!")
    print("=" * 60)
    print("\nYou can now start the application with:")
    print("  python run.py")
    print("\nOr use Flask CLI:")
    print("  flask run")
    print("\n" + "=" * 60)


if __name__ == "__main__":
    main()
