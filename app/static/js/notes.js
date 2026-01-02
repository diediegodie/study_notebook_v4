// Notes functionality - communicates with backend API

const API_BASE = '/api/notes';

const Notes = {
    async listNotes(includeArchived = false) {
        const url = new URL(API_BASE, window.location.origin);
        if (includeArchived) url.searchParams.set('include_archived', 'true');

        const res = await fetch(url.toString(), { method: 'GET', headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error(`Failed to list notes: ${res.status}`);
        return res.json();
    },

    async createNote({ title = 'Untitled', content = '', tags = [] } = {}) {
        // Ensure tags is always an array for consistency
        const tagsArray = Array.isArray(tags) ? tags : (typeof tags === 'string' && tags.length ? tags.split(',').map(t => t.trim()).filter(Boolean) : []);
        const payload = { title, content, tags: tagsArray };
        const res = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            console.error('[notes] createNote response error', { status: res.status, body: err });
            throw new Error(err.error || `Create failed: ${res.status}`);
        }
        const data = await res.json();
        return data;
    },

    async updateNote(id, data) {
        // Normalize tags in the update payload to always be an array
        if (data && Object.prototype.hasOwnProperty.call(data, 'tags')) {
            const t = data.tags;
            data.tags = Array.isArray(t) ? t : (typeof t === 'string' && t.length ? t.split(',').map(x => x.trim()).filter(Boolean) : []);
        }
        // request logged only on error; keep payload normalized
        const res = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            console.error('[notes] updateNote response error', { status: res.status, body: err });
            throw new Error(err.error || `Update failed: ${res.status}`);
        }
        const out = await res.json();
        return out;
    },

    async deleteNote(id) {
        const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE', headers: { 'Accept': 'application/json' } });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Delete failed: ${res.status}`);
        }
        return res.json();
    },

    async searchNotes(query) {
        const url = new URL(`${API_BASE}/search`, window.location.origin);
        url.searchParams.set('q', query);
        const res = await fetch(url.toString(), { method: 'GET', headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        return res.json();
    }
};

// Initialize when DOM is loaded
// Expose Notes and avoid noisy startup logs in production

// Export for testing/other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Notes;
}
// Expose globally for inline scripts and other modules
if (typeof window !== 'undefined') {
    window.Notes = Notes;
}
