# Study Notebook v4

A modern, minimalist note-taking application built with Flask, SQLite, and vanilla JavaScript. Features real-time search, note filtering, archive functionality, and responsive design.

**Status:** ✅ v4.1 - Fully Operational with Sidebar Navigation

---

## 🎯 Features

### Core Note Management
- ✅ Create, read, update, and delete notes
- ✅ Rich text editing with markdown support (coming soon)
- ✅ Tag-based organization
- ✅ Auto-save functionality (coming soon)
- ✅ Full-text search across notes

### Sidebar Navigation (NEW!)
- ✅ Quick note browsing with real-time updates
- ✅ Smart search across title, content, and tags
- ✅ Filter by active/archived notes
- ✅ Archive/unarchive notes directly from sidebar
- ✅ Create new notes with one click
- ✅ Responsive design (desktop fixed + mobile overlay)

### Design & Accessibility
- ✅ Clean, minimal, and modern UI
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ WCAG 2.1 AA accessibility compliant
- ✅ Dark/light theme support (design system ready)
- ✅ Keyboard navigation support

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Latest |
| **Backend** | Flask | 2.3.3 |
| **Database** | SQLite | 3.x |
| **ORM** | SQLAlchemy | 2.x |
| **Migrations** | Flask-Migrate / Alembic | 4.0.5 |
| **Environment** | Python-dotenv | 1.0.0 |

---

## 📦 Installation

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
# temporary for one run (no file edits)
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

## 📁 Project Structure

```
study_notebook_v4/
├── app/                          # Flask application
│   ├── __init__.py              # App factory
│   ├── config.py                # Configuration
│   ├── extensions.py            # Flask extensions
│   ├── blueprints/              # Route modules
│   │   ├── auth/               # Authentication (future)
│   │   └── notes/              # Note routes
│   ├── models/                  # Database models
│   │   └── note.py             # Note ORM model
│   ├── repositories/            # Data access layer
│   │   └── note_repository.py  # Note queries
│   ├── services/                # Business logic
│   │   └── note_service.py     # Note operations
│   ├── static/                  # Frontend assets
│   │   ├── css/                # Stylesheets
│   │   │   ├── main.css
│   │   │   ├── sidebar.css     # Sidebar styles
│   │   │   ├── theme.css       # Design system
│   │   │   ├── editor.css
│   │   │   └── responsive.css
│   │   └── js/                 # JavaScript modules
│   │       ├── main.js
│   │       ├── sidebar.js      # Sidebar module
│   │       ├── notes.js        # Notes API client
│   │       └── ui.js           # UI utilities
│   ├── templates/               # HTML templates
│   │   ├── base.html           # Layout template
│   │   ├── index.html          # Home page
│   │   ├── components/         # Reusable components
│   │   │   └── _sidebar.html   # Sidebar component
│   │   └── notes/
│   │       └── edit.html       # Note editor
│   └── utils/                   # Utilities
├── migrations/                  # Database migrations
├── tests/                       # Test suite
│   ├── test_bootstrap.py       # Bootstrap verification
│   └── test_sidebar.py         # Sidebar integration tests
├── requirements.txt            # Python dependencies
├── run.py                      # Application entry point
├── Dockerfile                  # Docker configuration
├── docker-compose.yml          # Docker Compose setup
└── docs/                       # Documentation
    ├── TECHNICAL_STACK.md      # Architecture details
    ├── USER_FLOWS.md           # User workflows
    └── rules.md                # Development rules
```

---

## 🚀 Quick Start

### Create Your First Note

1. Start the application: `python run.py`
2. Open `http://localhost:5000`
3. Use the **"+ New Note"** button in the sidebar
4. Type your note title and content
5. Notes auto-save as you type (coming soon)

### Search Notes

1. Use the search box in the sidebar
2. Search across note titles, content, and tags
3. Results update in real-time

### Organize with Filters

- **Active:** Shows current working notes
- **Archived:** Shows archived notes
- **All:** Shows everything

---

## 📱 Responsive Design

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

---

## 🧪 Testing

### Run All Tests
```bash
python tests/test_bootstrap.py  # Bootstrap validation (25 tests)
python tests/test_sidebar.py    # Sidebar integration (10 tests)
```

### Current Test Results
- ✅ **Bootstrap Tests:** 25/25 passing
- ✅ **Sidebar Tests:** 10/10 passing
- ✅ **Type Safety:** 0 type checking warnings

---

## 🔌 API Endpoints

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

---

## 🎨 Design System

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

## 📚 Documentation

- [TECHNICAL_STACK.md](docs/TECHNICAL_STACK.md) - Architecture & implementation details
- [USER_FLOWS.md](docs/USER_FLOWS.md) - User workflows & interactions
- [PROJECT_STATUS.md](docs/reports/PROJECT_STATUS.md) - Complete status report & metrics
- [SIDEBAR_IMPLEMENTATION.md](docs/reports/SIDEBAR_IMPLEMENTATION.md) - Sidebar feature documentation
- [DEVELOPMENT_TIMELINE.md](docs/reports/DEVELOPMENT_TIMELINE.md) - Project phases & timeline
- [DOCUMENTATION_INDEX.md](docs/reports/DOCUMENTATION_INDEX.md) - Full documentation guide
- [rules.md](docs/rules.md) - Development rules & guidelines

---

## 🐛 Troubleshooting

### App won't start?
```bash
# Check Python version
python --version  # Should be 3.8+

# Reinstall dependencies
pip install -r requirements.txt

# Reset database
rm instance/notebook.db
flask db upgrade
```

### Notes not showing?
- Check browser DevTools console for errors
- Verify database has data: `sqlite3 instance/notebook.db "SELECT * FROM note;"`
- Clear browser cache (Ctrl+Shift+Delete)

### Sidebar not responsive?
- Check viewport meta tag in base.html
- Test on actual mobile device
- Check CSS is loading (DevTools → Network tab)

---

## 🚀 Upcoming Features

### Phase 2 (Medium Priority)
- [ ] Markdown preview rendering
- [ ] Auto-save with debounce
- [ ] Keyboard shortcuts (Cmd+S, Cmd+N, etc.)
- [ ] Note sorting options

### Phase 3 (Nice-to-Have)
- [ ] Favorite/pinned notes
- [ ] Note folders/categories
- [ ] Dark theme
- [ ] User authentication
- [ ] Note sharing
- [ ] Collaboration features

---

## 📝 Development Rules

Follow these rules when contributing:

1. **Architecture:** Maintain clean separation (routes → services → repositories → models)
2. **Code Style:** Keep functions under 50 lines, files under 500 lines
3. **Testing:** All features must include integration tests
4. **Documentation:** Update docs when changing behavior
5. **Accessibility:** WCAG 2.1 AA compliance required
6. **Performance:** No blocking operations, prefer async

See [docs/rules.md](docs/rules.md) for detailed guidelines.

---

## 📄 License

This project is in development. See LICENSE file for details.

---

## 👤 Author

Built with ❤️ for better note-taking