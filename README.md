# Study Notebook v4

A modern, minimalist note-taking application built with Flask, SQLite, and vanilla JavaScript. Features real-time search, note filtering, archive functionality, and responsive design.

**Status:** In development - Operational with Sidebar Navigation

![Homepage](img/home.png)

---

## Features

### Core Note Management
- Create, read, update, and delete notes
- Rich text editing with markdown support (coming soon)
- Tag-based organization
- Auto-save functionality
- Full-text search across notes

### Sidebar Navigation
- Quick note browsing with real-time updates
- Smart search across title, content, and tags
- Filter by active/archived notes
- Archive/unarchive notes directly from sidebar
- Create new notes with one click
- Responsive design (desktop fixed + mobile overlay)


### Design & Accessibility
- Clean, minimal, and modern UI
- Fully responsive (mobile, tablet, desktop)
- WCAG 2.1 AA accessibility compliant
- Dark/light theme support (design system ready)
- Keyboard navigation support

![Markdown Preview](img/markdown.png)

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Latest |
| **Backend** | Flask | 2.3.3 |
| **Database** | SQLite | 3.x |
| **ORM** | SQLAlchemy | 2.x |
| **Migrations** | Flask-Migrate / Alembic | 4.0.5 |
| **Environment** | Python-dotenv | 1.0.0 |

---

## Quick Start

### Create Your First Note

1. Start the application: `python run.py`
2. Open `http://localhost:5000`
3. Use the **"+ New Note"** button in the sidebar
4. Type your note title and content
5. Notes auto-save as you type

![Note Example](img/note_example.png)

### Search Notes

1. Use the search box in the sidebar
2. Search across note titles, content, and tags
3. Results update in real-time

### Organize with Filters

- **Active:** Shows current working notes
- **Archived:** Shows archived notes
- **All:** Shows everything

---

## Responsive Design

### Desktop (1024px+)
- Fixed 300px sidebar on left
- Full editor view on right
- Optimized for work

### Tablet (768px - 1023px)
- Sidebar as full-height overlay
- Toggle with menu button
- Touch-friendly controls

### Mobile (320px - 767px)
- Sidebar slides in from left
- Full-screen overlay
- Optimized for small screens
- Simplified controls

### Color Palette
- Primary: `#3B82F6` (Blue)
- Text: `#1F2937` (Dark gray)
- Background: `#FFFFFF` (White)
- Surface: `#F9FAFB` (Light gray)
- Border: `#E5E7EB` (Lighter gray)

### Spacing Scale
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px

### Typography
- Font: System font stack (Inter, Segoe UI, Roboto)
- Base size: 16px
- Line height: 1.5

---

## Installation

### Requirements
- Python 3.8+
- pip (Python package manager)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd study_notebook_v4
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Notes about secrets & quick dev start**

- The app provides a development-safe default for `SECRET_KEY` when `FLASK_ENV` is not `production`. For local development you can either set `SECRET_KEY` in a `.env` file (recommended) or start the app inline:

```bash
SECRET_KEY=dev-secret FLASK_APP=run.py FLASK_ENV=development python run.py
```

- A helper script `scripts/dev_bootstrap.sh` is provided to create a local `.venv`, install dependencies and copy `.env.example` to `.env` if none exists. It is optional but convenient for new devs:

```bash
bash scripts/dev_bootstrap.sh
```

4. **Initialize database**
   ```bash
   flask db upgrade
   ```

5. **Run the application**
   ```bash
   python run.py
   ```

The app will start at `http://localhost:5000`

---

## Testing

### Run All Tests
```bash
python tests/test_bootstrap.py
python tests/test_sidebar.py
```

### Current Test Results
- **Bootstrap Tests:** 25/25 passing
- **Sidebar Tests:** 10/10 passing
- **Type Safety:** 0 type checking warnings

---

## API Endpoints

### Notes API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes` | List all notes (supports `include_archived` param) |
| GET | `/api/notes/search?q=query` | Search notes |
| GET | `/api/notes/{id}` | Get single note |
| POST | `/api/notes` | Create new note |
| PUT | `/api/notes/{id}` | Update note |
| POST | `/api/notes/{id}/archive` | Toggle archive status |
| DELETE | `/api/notes/{id}` | Delete note |

### Response Format
```json
{
  "id": 1,
  "title": "Note Title",
  "content": "Note content...",
  "tags": ["tag1", "tag2"],
  "is_archived": false,
  "created_at": "2024-01-02T10:30:00",
  "updated_at": "2024-01-02T10:30:00"
}
```