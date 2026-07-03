# TECHNICAL STACK

## Overview
This document defines the recommended technology stack for the "Bloco de Notas Tunado" project (v4), based on the project's philosophy of simplicity, usability, and local-first principles. The stack is designed to support a minimalist, fast, and user-friendly note-taking application, with flexibility for future enhancements.

---

## 1. Core Technologies

### Frontend
- **HTML5**: Structure and semantic markup for the user interface.
- **CSS3**: Styling, layout, and responsive design.
- **JavaScript (ES6+)**: Client-side interactivity and logic.

### Backend
- **Python 3.x**: Main backend language for business logic and integration.
- **Flask**: Lightweight web framework for serving the application, APIs, and handling routing.

---

## 2. Rationale
- **HTML/CSS/JS**: Universal, easy to maintain, and enables a modern, responsive UI.
- **Python + Flask**: Simple, robust, and ideal for rapid prototyping and local-first apps. Flask allows easy extension with libraries as the project grows.

---

## 3. Future/Optional Integrations
- **Frontend Libraries**: (To be evaluated as needed)
  - React, Vue, or Alpine.js for advanced UI (optional, not MVP)
  - Bootstrap or Tailwind CSS for faster styling (optional)
- **Backend Enhancements**:
  - Flask-Login for authentication (if needed)
  - Flask-SQLAlchemy for ORM/database management
  - Flask-RESTful for API structure
- **Database**:
  - SQLite (default, local)
  - Optionally: PostgreSQL or MySQL for advanced use cases
- **Sync/Cloud**:
  - Google Drive API for backup/sync (optional, not MVP)
- **Testing**:
  - Pytest for backend
  - Jest or Mocha for frontend JS (if needed)

---

## 4. Project Structure (Proposed)

```
study_notebook_v4/
├── app.py              # Flask entry point
├── static/
│   ├── css/
│   ├── js/
│   └── img/
├── templates/          # HTML templates (Jinja2)
├── database/           # SQLite DB and migrations
├── docs/               # Documentation
└── README.md
```

---

## 5. Principles
- **Minimal dependencies** for MVP
- **Local-first**: All data stored locally by default
- **Extensible**: Stack allows easy addition of new tools/libraries as needed
- **Cross-platform**: Runs on Windows, Linux, Mac (via Python/Flask)

---

## 6. Next Steps
- Define MVP features and UI flows
- Set up initial Flask app and folder structure
- Build basic HTML/CSS/JS frontend
- Integrate with Python backend
- Document all decisions and future stack changes in this file

---