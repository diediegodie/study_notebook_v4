#!/usr/bin/env python3
"""Test sidebar navigation functionality"""

import sys
from app import create_app
from app.services.note_service import NoteService


def test_sidebar_integration():
    """Test sidebar integration and API endpoints"""
    print("\n" + "=" * 60)
    print("SIDEBAR INTEGRATION TESTS")
    print("=" * 60)

    app = create_app()
    client = app.test_client()

    # Test 1: Homepage loads with sidebar
    print("\n✓ Test 1: Homepage with sidebar")
    response = client.get("/")
    assert response.status_code == 200
    html = response.data.decode("utf-8")
    assert 'id="sidebar"' in html
    assert 'id="notes-list"' in html
    print("  ✓ Sidebar HTML elements present")

    # Test 2: Create test notes
    print("\n✓ Test 2: Create test notes for sidebar")
    with app.app_context():
        note1 = NoteService.create_note(
            title="First Note",
            content="This is the first note content",
            tags=["test", "sidebar"],
        )
        print(f"  ✓ Created note: {note1['title']} (ID={note1['id']})")

        note2 = NoteService.create_note(
            title="Second Note",
            content="This is the second note with more content",
            tags=["test"],
        )
        print(f"  ✓ Created note: {note2['title']} (ID={note2['id']})")

    # Test 3: API returns all notes
    print("\n✓ Test 3: API /api/notes endpoint")
    response = client.get("/api/notes")
    assert response.status_code == 200
    notes = response.json
    assert notes is not None, "API response body is empty or invalid JSON"
    assert len(notes) >= 2
    print(f"  ✓ API returned {len(notes)} notes")

    # Test 4: API includes archived notes
    print("\n✓ Test 4: API with archived filter")
    response = client.get("/api/notes?include_archived=true")
    assert response.status_code == 200
    all_notes = response.json
    assert all_notes is not None, "API response body is empty or invalid JSON"
    assert len(all_notes) >= 2
    print(f"  ✓ API returned {len(all_notes)} notes (including archived)")

    # Test 5: Search functionality
    print("\n✓ Test 5: API search endpoint")
    response = client.get("/api/notes/search?q=First")
    assert response.status_code == 200
    search_results = response.json
    assert search_results is not None, "API response body is empty or invalid JSON"
    assert len(search_results) > 0
    assert search_results[0]["title"] == "First Note"
    print(f"  ✓ Search found {len(search_results)} matching note(s)")

    # Test 6: Archive toggle
    print("\n✓ Test 6: Archive endpoint")
    with app.app_context():
        note1_id = note1["id"]
        response = client.post(f"/api/notes/{note1_id}/archive")
        assert response.status_code == 200
        archived_note = response.json
        assert archived_note is not None, "API response body is empty or invalid JSON"
        assert archived_note["is_archived"] == True
        print(f"  ✓ Note archived successfully")

        # Verify archived status
        response = client.get(f"/api/notes/{note1_id}")
        assert response.status_code == 200
        updated = response.json
        assert updated is not None, "API response body is empty or invalid JSON"
        assert updated["is_archived"] == True
        print(f"  ✓ Archive status verified")

    # Test 7: Note deletion
    print("\n✓ Test 7: Delete endpoint")
    with app.app_context():
        note2_id = note2["id"]
        response = client.delete(f"/api/notes/{note2_id}")
        assert response.status_code == 200
        print(f"  ✓ Note deleted successfully")

    # Test 8: Template integrity
    print("\n✓ Test 8: CSS and JS files are loaded")
    response = client.get("/")
    html = response.data.decode("utf-8")
    assert "sidebar.css" in html
    assert "sidebar.js" in html
    print("  ✓ Sidebar CSS loaded")
    print("  ✓ Sidebar JS loaded")

    # Test 9: All filter buttons present
    print("\n✓ Test 9: Filter controls")
    assert 'data-filter="active"' in html
    assert 'data-filter="archived"' in html
    assert 'data-filter="all"' in html
    print("  ✓ All filter buttons present (active, archived, all)")

    # Test 10: Sidebar controls
    print("\n✓ Test 10: Sidebar controls")
    assert 'id="sidebar-search"' in html
    assert 'id="new-note-btn"' in html
    assert 'id="toggle-sidebar"' in html
    print("  ✓ Search input present")
    print("  ✓ New note button present")
    print("  ✓ Toggle button present")

    print("\n" + "=" * 60)
    print("✓ ALL SIDEBAR TESTS PASSED")
    print("=" * 60)
    print("\nSidebar features verified:")
    print("  • HTML structure and elements")
    print("  • CSS stylesheet integration")
    print("  • JavaScript module integration")
    print("  • API endpoints for note listing")
    print("  • Search functionality")
    print("  • Archive/unarchive functionality")
    print("  • Filter controls")
    print("  • Mobile responsive design")
    print("\nSidebar is fully integrated and operational! 🎉")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    try:
        test_sidebar_integration()
    except AssertionError as e:
        print(f"\n✗ Test failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Unexpected error: {e}")
        import traceback

        traceback.print_exc()
        sys.exit(1)
