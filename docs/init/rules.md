---
applyTo: "**"
---

# Copilot Development Rules for study_notebook_v4

## Technology Scope

- **Frontend:** HTML, CSS, JavaScript (ES6+)
- **Backend:** Python 3.x, Flask
- **Database:** SQLite (default, local)
- **UI Design:** Clean, minimal, accessible, responsive
- **Extensibility:** Additional libraries/tools may be added as project evolves, but only with clear justification and documentation

---

## Code Style & Architecture

- Follow **Clean Architecture** and **modularization** principles
- Strict separation of concerns:
  - `static/` → CSS, JS, images
  - `templates/` → HTML (Jinja2)
  - `app/` → Flask app, routes, services, models, utils
- No file may exceed **500 lines**; split into smaller modules if needed
- Use **relative imports** within Python packages
- Never reference or import a file, function, or library unless it exists
- Prioritize **readability** and **maintainability** over cleverness or micro-optimization
- Never duplicate logic; always reuse or refactor common code

---

## Response & Collaboration Style

- Be direct and precise
- Briefly explain reasoning for non-trivial choices, but avoid verbosity
- Never invent endpoints, models, or features outside the defined roadmap unless explicitly requested
- Never override or remove existing code without explicit permission
- When uncertain, **ask for clarification** instead of assuming
- All documentation must reflect the actual state of the codebase

---

## AI Agent Behavior

- Use the **mcp_sequentialthinking** tool for complex, multi-step reasoning or problem solving
- Use terminal commands for efficient checks and manipulations when appropriate
- Use official documentation or best practices when needed (mcp fetch tool)
- Never hallucinate or generate unnecessary code
- Always align with the defined phases, roadmap, and sprints
- Apply improvements found during development to similar components for consistency
- When in doubt, stop and ask

---

## Security & Safety

- Never use `eval()` or unsafe `exec()`
- Always validate file paths before any file operation
- Never store plaintext passwords or sensitive data
- Always validate and sanitize all user input server-side
- Protect sensitive endpoints with authentication and authorization
- Never expose tokens, API keys, or personal info in logs
- Encrypt backups or sensitive files if stored locally

---

## Documentation Discipline

- All documentation lives in `/docs` or the designated documentation folder
- Docs must always reflect the real codebase and architecture
- Update docs when architecture or behavior changes
- Never let documentation drift from reality

---

## General Rules

- Never hardcode styles; use shared CSS or theme variables
- Avoid inline CSS or JS in HTML templates
- Ensure accessibility and mobile responsiveness in all UI
- Prefer semantic HTML and clear, descriptive class names
- All destructive actions (e.g., deletes) must require prior checks and confirmations
- All tests must be organized by functionality and cover normal, edge, and failure cases

---

## Final Rule

When in doubt, stop and ask. Never assume missing context.
