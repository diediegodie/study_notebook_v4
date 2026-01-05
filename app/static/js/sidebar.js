// Sidebar Navigation Module
const Sidebar = {
    state: {
        isOpen: true,
        currentFilter: 'active',
        searchQuery: '',
        notes: [],
        currentNoteId: null,
    },

    elements: {
        sidebar: null,
        overlay: null,
        container: null,
        searchInput: null,
        filterBtns: null,
        notesList: null,
        toggleBtn: null,
        closeBtn: null,
        newNoteBtn: null,
    },

    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.loadNotes();
        this.setupResponsive();
    },

    cacheElements() {
        this.elements.sidebar = document.getElementById('sidebar');
        this.elements.overlay = document.getElementById('sidebar-overlay');
        // Cache main app container to toggle layout classes when sidebar closes
        this.elements.container = document.querySelector('.app-container');
        this.elements.searchInput = document.getElementById('sidebar-search');
        this.elements.filterBtns = document.querySelectorAll('.filter-btn');
        this.elements.notesList = document.getElementById('notes-list');
        this.elements.toggleBtn = document.getElementById('toggle-sidebar');
        this.elements.closeBtn = document.getElementById('close-sidebar');
        this.elements.newNoteBtn = document.getElementById('new-note-btn');
    },

    setupEventListeners() {
        // Toggle sidebar
        if (this.elements.toggleBtn) {
            this.elements.toggleBtn.addEventListener('click', () => this.toggleSidebar());
        }

        if (this.elements.closeBtn) {
            this.elements.closeBtn.addEventListener('click', () => this.toggleSidebar());
        }

        // Overlay click to close
        if (this.elements.overlay) {
            this.elements.overlay.addEventListener('click', () => this.toggleSidebar());
        }

        // Search functionality
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', (e) => {
                this.state.searchQuery = e.target.value;
                this.renderNotes();
            });
        }

        // Filter buttons
        this.elements.filterBtns.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // New note button
        if (this.elements.newNoteBtn) {
            this.elements.newNoteBtn.addEventListener('click', () => {
                window.location.href = '/notes/new';
            });
        }
    },

    setupResponsive() {
        const isMobile = window.innerWidth < 768;
        if (isMobile) {
            // On mobile start closed so user opens via toggle (overlay will show on open)
            this.closeSidebar();
            if (this.elements.closeBtn) this.elements.closeBtn.style.display = 'block';
        }

        window.addEventListener('resize', () => {
            const nowMobile = window.innerWidth < 768;
            if (nowMobile) {
                // Mobile: keep the current open/closed state; show close button when open
                if (this.state.isOpen) {
                    if (this.elements.closeBtn) this.elements.closeBtn.style.display = 'block';
                }
            } else {
                // Desktop: ensure sidebar is open and remove mobile-only close button
                if (!this.state.isOpen) {
                    this.openSidebar();
                }
                if (this.elements.closeBtn) this.elements.closeBtn.style.display = 'none';
            }
        });
    },

    async loadNotes() {
        try {
            const response = await fetch('/api/notes?include_archived=true');
            if (!response.ok) throw new Error('Failed to load notes');

            const notes = await response.json();
            this.state.notes = notes;
            this.renderNotes();
        } catch (err) {
            console.error('Error loading notes:', err);
            this.showError('Failed to load notes');
        }
    },

    renderNotes() {
        const filtered = this.filterNotes();

        if (filtered.length === 0) {
            this.elements.notesList.innerHTML = `
                <li class="notes-list-empty">
                    <p>${this.state.searchQuery ? 'No matching notes' : 'No notes yet'}</p>
                    <small>${this.state.searchQuery ? 'Try a different search' : 'Create your first note to get started'}</small>
                </li>
            `;
            return;
        }

        const html = filtered
            .map((note) => this.renderNoteItem(note))
            .join('');

        this.elements.notesList.innerHTML = html;

        // Attach event listeners to note items
        document.querySelectorAll('.note-item').forEach((item) => {
            const noteId = parseInt(item.dataset.noteId);

            // Click to select note
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.note-archive-btn')) {
                    this.selectNote(noteId);
                }
            });

            // Archive button
            const archiveBtn = item.querySelector('.note-archive-btn');
            if (archiveBtn) {
                archiveBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleArchive(noteId);
                });
            }
        });
    },

    renderNoteItem(note) {
        const excerpt = note.content
            .replace(/[#*`\[\]()]/g, '')
            .substring(0, 60)
            .trim() + (note.content.length > 60 ? '...' : '');

        const date = new Date(note.updated_at).toLocaleDateString('pt-BR', {
            month: 'short',
            day: 'numeric',
        });

        const archiveIcon = note.is_archived ? '📌' : '📌';
        const archivedClass = note.is_archived ? 'archived' : '';
        const activeClass = this.state.currentNoteId === note.id ? 'active' : '';

        return `
            <li class="note-item ${archivedClass} ${activeClass}" data-note-id="${note.id}">
                <div class="note-item-content">
                    <div class="note-item-title">${this.escapeHtml(note.title)}</div>
                    ${excerpt ? `<div class="note-item-excerpt">${this.escapeHtml(excerpt)}</div>` : ''}
                    <div class="note-item-date">${date}</div>
                </div>
                <div class="note-item-actions">
                    <button class="note-archive-btn" title="${note.is_archived ? 'Unarchive' : 'Archive'}" aria-label="${note.is_archived ? 'Unarchive note' : 'Archive note'}">
                        ${archiveIcon}
                    </button>
                </div>
            </li>
        `;
    },

    filterNotes() {
        let filtered = this.state.notes;

        // Filter by archive status
        if (this.state.currentFilter === 'active') {
            filtered = filtered.filter((n) => !n.is_archived);
        } else if (this.state.currentFilter === 'archived') {
            filtered = filtered.filter((n) => n.is_archived);
        }

        // Filter by search query
        if (this.state.searchQuery) {
            const query = this.state.searchQuery.toLowerCase();
            filtered = filtered.filter((n) => 
                n.title.toLowerCase().includes(query) ||
                n.content.toLowerCase().includes(query) ||
                (n.tags && n.tags.join(' ').toLowerCase().includes(query))
            );
        }

        // Sort by update date (most recent first)
        filtered.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        return filtered;
    },

    async selectNote(noteId) {
        this.state.currentNoteId = noteId;
        window.location.href = `/notes/${noteId}/edit`;
    },

    async toggleArchive(noteId) {
        try {
            const note = this.state.notes.find((n) => n.id === noteId);
            if (!note) return;

            const response = await fetch(`/api/notes/${noteId}/archive`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });

            if (!response.ok) throw new Error('Failed to archive note');

            const updated = await response.json();

            // Update local state
            const localNote = this.state.notes.find((n) => n.id === noteId);
            if (localNote) {
                localNote.is_archived = updated.is_archived;
            }

            this.renderNotes();

            const msg = updated.is_archived ? 'Note archived' : 'Note restored';
            if (window.UI && UI.showNotification) {
                UI.showNotification(msg, 'success');
            }
        } catch (err) {
            console.error('Error archiving note:', err);
            if (window.UI && UI.showNotification) {
                UI.showNotification('Failed to archive note', 'error');
            }
        }
    },

    setFilter(filter) {
        this.state.currentFilter = filter;

        // Update active button
        this.elements.filterBtns.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
            btn.setAttribute('aria-pressed', btn.dataset.filter === filter);
        });

        this.renderNotes();
    },

    toggleSidebar() {
        if (this.state.isOpen) {
            this.closeSidebar();
        } else {
            this.openSidebar();
        }
    },

    // Mobile vs Desktop behavior: on mobile opening the sidebar should show the overlay
    // and prevent background scroll. On desktop, closing the sidebar should expand the
    // main content (add .sidebar-closed to container) and NOT show the dark overlay.
    openSidebar() {
        this.state.isOpen = true;
        this.elements.sidebar.classList.remove('closed');
        // Show overlay only on small screens
        if (window.innerWidth < 768) {
            this.elements.overlay.classList.add('visible');
            document.body.style.overflow = 'hidden';
        } else {
            this.elements.overlay.classList.remove('visible');
            document.body.style.overflow = '';
        }
        if (this.elements.container) {
            this.elements.container.classList.remove('sidebar-closed');
        }
    },

    closeSidebar() {
        this.state.isOpen = false;
        this.elements.sidebar.classList.add('closed');
        // On close we remove overlay and restore scroll; on desktop we also mark container
        // as sidebar-closed so the main content expands into the left area.
        if (this.elements.overlay) this.elements.overlay.classList.remove('visible');
        document.body.style.overflow = '';
        if (this.elements.container) {
            this.elements.container.classList.add('sidebar-closed');
        }
    },

    showError(message) {
        if (window.UI && UI.showNotification) {
            UI.showNotification(message, 'error');
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Public method to refresh notes (called when notes change)
    refresh() {
        this.loadNotes();
    },

    // Add listener for note updates from editor
    onNoteUpdated(callback) {
        // This can be called by other modules to update sidebar when notes change
        this.refresh();
        if (callback) callback();
    },
};

// Initialize sidebar when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Sidebar.init();
    if (window.DEBUG_MODE) console.log && console.log('Sidebar module initialized');
});

// Expose globally for other modules
if (typeof window !== 'undefined') {
    window.Sidebar = Sidebar;
}
