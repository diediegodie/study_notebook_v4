// Editor functionality for note creation/editing

class NoteEditor {
  constructor() {
    this.noteId = null;
    this.isPreviewVisible = true;
    this.autoSaveInterval = null;
    this.hasUnsavedChanges = false;
    this.lastSaveTime = null;
    this._debounceTimer = null;
    this._debounceDelay = 2000; // ms

    this.initializeElements();
    this.setupEventListeners();
    this.setupAutoSave();
    this.updateCounts();
    this.renderPreview();

    // mark app container as editing when editor page is active
    const appContainer = document.querySelector('.app-container');
    if (appContainer) appContainer.classList.add('editing');
  }

  initializeElements() {
    this.elements = {
      titleInput: document.getElementById('note-title'),
      contentInput: document.getElementById('note-content'),
      tagsInput: document.getElementById('note-tags'),
      previewElement: document.getElementById('markdown-preview'),
      saveButton: document.getElementById('save-note'),
      togglePreviewButton: document.getElementById('toggle-preview'),
      moreActionsButton: document.getElementById('more-actions'),
      moreActionsMenu: document.getElementById('more-actions-menu'),
      saveStatus: document.getElementById('save-status'),
      lastSaved: document.getElementById('last-saved'),
      wordCount: document.getElementById('word-count'),
      charCount: document.getElementById('char-count'),
      deleteButton: document.getElementById('delete-note'),
      archiveButton: document.getElementById('archive-note'),
      exportButton: document.getElementById('export-note'),
      duplicateButton: document.getElementById('duplicate-note')
    };

    const editorPage = document.querySelector('.editor-page');
    if (editorPage && editorPage.dataset && editorPage.dataset.noteId) {
      this.noteId = editorPage.dataset.noteId;
    }
  }

  setupEventListeners() {
    if (this.elements.titleInput) {
      this.elements.titleInput.addEventListener('input', (e) => {
        this.hasUnsavedChanges = true;
        this.updateCounts();
        // Treat title edits like content: debounced save
        this.scheduleSave();
      });
      // On blur, do an immediate save to persist title quickly
      this.elements.titleInput.addEventListener('blur', () => {
        if (this.hasUnsavedChanges) {
          this.saveNote().catch((err) => console.error('Title blur save failed:', err));
        }
      });
    }

    if (this.elements.contentInput) {
      this.elements.contentInput.addEventListener('input', () => {
        this.hasUnsavedChanges = true;
        this.updateCounts();
        this.renderPreview();
        // Debounced save: 2s after user stops typing
        this.scheduleSave();
      });
    }

    if (this.elements.tagsInput) {
      this.elements.tagsInput.addEventListener('input', () => {
        this.hasUnsavedChanges = true;
        // Save tags immediately (small, cheap update)
        this.saveNote().catch((err) => console.error('Tags save failed:', err));
      });
    }

    if (this.elements.saveButton) {
      this.elements.saveButton.addEventListener('click', () => this.saveNote());
    }

    if (this.elements.togglePreviewButton) {
      this.elements.togglePreviewButton.addEventListener('click', () => this.togglePreview());
    }

    if (this.elements.moreActionsButton) {
      this.elements.moreActionsButton.addEventListener('click', (e) => {
        e.stopPropagation();
        this.elements.moreActionsMenu.classList.toggle('show');
      });
    }

    document.addEventListener('click', () => {
      if (this.elements.moreActionsMenu) this.elements.moreActionsMenu.classList.remove('show');
    });

    if (this.elements.deleteButton) this.elements.deleteButton.addEventListener('click', () => this.deleteNote());
    if (this.elements.archiveButton) this.elements.archiveButton.addEventListener('click', () => this.archiveNote());
    if (this.elements.exportButton) this.elements.exportButton.addEventListener('click', () => this.exportNote());
    if (this.elements.duplicateButton) this.elements.duplicateButton.addEventListener('click', () => this.duplicateNote());

    document.querySelectorAll('.toolbar-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const format = e.target.dataset.format;
        this.applyFormat(format);
        // formatting is an explicit action — persist immediately
        this.saveNote().catch((err) => console.error('Format save failed:', err));
      });
    });

    window.addEventListener('beforeunload', (e) => {
      if (this.hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    });
  }

  setupAutoSave() {
    this.saveQueued = false;
    this.saving = false;
    // Backup save every 60s regardless of changes (safety net)
    this.autoSaveInterval = setInterval(() => {
      if (this.hasUnsavedChanges) {
        this.saveNote().catch((err) => console.error('Auto-save failed:', err));
      }
    }, 60000);
  }

  scheduleSave() {
    // Indicate a scheduled save in the UI
    try {
      this.updateSaveStatus('queued', 'Saving soon');
    } catch (e) {
      // ignore UI errors
    }

    if (this._debounceTimer) clearTimeout(this._debounceTimer);
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      if (this.hasUnsavedChanges) {
        this.saveNote().catch((err) => console.error('Debounced save failed:', err));
      }
    }, this._debounceDelay);
  }

  getNotePayload() {
    const title = (this.elements.titleInput && this.elements.titleInput.value.trim()) || 'Untitled';
    const content = (this.elements.contentInput && this.elements.contentInput.value) || '';
    const tagsRaw = (this.elements.tagsInput && this.elements.tagsInput.value) || '';
    const tags = tagsRaw.split(',').map((t) => t.trim()).filter((t) => t);
    return { title, content, tags };
  }

  async saveNote() {
    const payloadPreview = this.elements.titleInput && this.elements.titleInput.value ? this.elements.titleInput.value.slice(0, 80) : null;
    if (this.saving) {
      this.saveQueued = true;
      return;
    }
    this.saving = true;
    const payload = this.getNotePayload();
    const title = payload.title;
    const content = payload.content;
    const tags = payload.tags;

    this.setSavingState(true);

    try {
      let result;
      if (this.noteId) {
        result = await window.Notes.updateNote(this.noteId, { title, content, tags });
      } else {
        result = await window.Notes.createNote({ title, content, tags });
        if (result && result.id) {
          this.noteId = result.id;
          window.history.replaceState({}, '', `/notes/${this.noteId}/edit`);
        }
      }

      this.handleSaveSuccess(result);
      return result;
    } catch (error) {
      console.error('Error saving note:', error);
      this.updateSaveStatus('error', 'Error saving');
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Error saving note', 'error');
      // detailed error object logged via console.error above
      throw error;
    } finally {
      this.setSavingState(false);
      this.saving = false;
      if (this.saveQueued) {
        this.saveQueued = false;
        this.saveNote().catch((err) => console.error('Queued save failed:', err));
      }
    }
  }

  handleSaveSuccess(result) {
    this.hasUnsavedChanges = false;
    this.lastSaveTime = new Date();
    this.updateSaveStatus('saved', 'Saved');
    if (window.UI && window.UI.showNotification) window.UI.showNotification('Note saved successfully', 'success');
  }

  async deleteNote() {
    if (!this.noteId) return;
    if (!confirm('Are you sure you want to delete this note? This action cannot be undone.')) return;
    try {
      await window.Notes.deleteNote(this.noteId);
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Note deleted', 'success');
      window.location.href = '/';
    } catch (error) {
      console.error('Error deleting note:', error);
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Error deleting note', 'error');
    }
  }

  async archiveNote() {
    if (!this.noteId) return;
    try {
      await window.Notes.archiveNote(this.noteId);
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Note archived', 'success');
      window.location.href = '/';
    } catch (error) {
      console.error('Error archiving note:', error);
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Error archiving note', 'error');
    }
  }

  exportNote() {
    const title = (this.elements.titleInput && this.elements.titleInput.value.trim()) || 'Untitled';
    const content = (this.elements.contentInput && this.elements.contentInput.value) || '';
    const tags = this.elements.tagsInput && this.elements.tagsInput.value;
    const markdownContent = `# ${title}\n\n${content}\n\n---\nTags: ${tags}\nExported from Bloco de Notas Tunado`;
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (window.UI && window.UI.showNotification) window.UI.showNotification('Note exported as Markdown', 'success');
  }

  async duplicateNote() {
    const title = (this.elements.titleInput && this.elements.titleInput.value.trim()) || 'Untitled';
    const content = (this.elements.contentInput && this.elements.contentInput.value) || '';
    const tags = (this.elements.tagsInput && this.elements.tagsInput.value) || '';
    const tagList = tags.split(',').map((t) => t.trim()).filter((t) => t);
    try {
      await window.Notes.createNote({ title: `Copy of ${title}`, content, tags: tagList });
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Note duplicated', 'success');
    } catch (error) {
      console.error('Error duplicating note:', error);
      if (window.UI && window.UI.showNotification) window.UI.showNotification('Error duplicating note', 'error');
    }
  }

  togglePreview() {
    this.isPreviewVisible = !this.isPreviewVisible;
    const editorColumn = document.getElementById('editor-column');
    const previewColumn = document.getElementById('preview-column');
    if (this.isPreviewVisible) {
      editorColumn.style.flex = '1';
      previewColumn.style.display = 'flex';
      if (this.elements.togglePreviewButton) this.elements.togglePreviewButton.textContent = '👁️';
    } else {
      editorColumn.style.flex = '2';
      previewColumn.style.display = 'none';
      if (this.elements.togglePreviewButton) this.elements.togglePreviewButton.textContent = '📝';
    }
    try {
      if (this.elements.togglePreviewButton) {
        this.elements.togglePreviewButton.setAttribute('aria-pressed', String(this.isPreviewVisible));
        this.elements.togglePreviewButton.setAttribute('aria-label', this.isPreviewVisible ? 'Hide editor, show preview' : 'Show editor, hide preview');
      }
    } catch (e) {
      // ignore
    }
  }

  applyFormat(format) {
    const textarea = this.elements.contentInput;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);

    let formattedText = selectedText;
    let insertPosition = end;

    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'h1':
        formattedText = `# ${selectedText}`;
        break;
      case 'h2':
        formattedText = `## ${selectedText}`;
        break;
      case 'h3':
        formattedText = `### ${selectedText}`;
        break;
      case 'h4':
        formattedText = `#### ${selectedText}`;
        break;
      case 'h5':
        formattedText = `##### ${selectedText}`;
        break;
      case 'h6':
        formattedText = `###### ${selectedText}`;
        break;
      case 'list':
        formattedText = `- ${selectedText}`;
        break;
      case 'link':
        formattedText = `[${selectedText}](url)`;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        break;
      case 'hr':
        formattedText = '---';
        insertPosition = start + 3;
        break;
      default:
        break;
    }

    textarea.setRangeText(formattedText, start, end, 'end');
    if (format === 'hr') {
      textarea.selectionStart = insertPosition;
      textarea.selectionEnd = insertPosition;
    }
    textarea.focus();
    this.renderPreview();
    this.hasUnsavedChanges = true;
  }
  // Note: single `renderPreview` implementation is below; earlier duplicate removed.

  updateCounts() {
    const content = (this.elements.contentInput && this.elements.contentInput.value) || '';
    const title = (this.elements.titleInput && this.elements.titleInput.value) || '';
    const fullText = `${title} ${content}`;
    const words = fullText.trim().split(/\s+/).filter((w) => w.length > 0);
    const wordCount = words.length;
    const charCount = fullText.length;
    if (this.elements.wordCount) this.elements.wordCount.textContent = `${wordCount} word${wordCount !== 1 ? 's' : ''}`;
    if (this.elements.charCount) this.elements.charCount.textContent = `${charCount} character${charCount !== 1 ? 's' : ''}`;
  }

  updateSaveStatus(state, message) {
    if (this.elements.saveStatus) {
      this.elements.saveStatus.textContent = message;
      this.elements.saveStatus.className = state;
    }
    if (this.lastSaveTime && this.elements.lastSaved && window.UI && window.UI.formatDate) {
      this.elements.lastSaved.textContent = `at ${window.UI.formatDate(this.lastSaveTime)}`;
    }
  }

  setSavingState(isSaving) {
    if (window.UI && window.UI.setLoading && this.elements.saveButton) {
      window.UI.setLoading(this.elements.saveButton, isSaving);
    } else if (this.elements.saveButton) {
      this.elements.saveButton.disabled = isSaving;
      this.elements.saveButton.textContent = isSaving ? 'Saving...' : 'Save';
    }

    // Reflect correct save status depending on whether there are unsaved changes
    if (isSaving) {
      this.updateSaveStatus('saving', 'Saving...');
    } else if (this.hasUnsavedChanges) {
      this.updateSaveStatus('queued', 'Not saved');
    } else if (this.lastSaveTime) {
      this.updateSaveStatus('saved', 'Saved');
    } else {
      this.updateSaveStatus('', 'Not saved');
    }
  }

  // Sequential line-by-line markdown preview renderer
  // Processes each line in source order, preserving exact sequence of blocks
  renderPreview() {
    const content = (this.elements.contentInput && this.elements.contentInput.value) || '';
    if (!content.trim()) {
      if (this.elements.previewElement) this.elements.previewElement.innerHTML = '<p class="muted">Nothing to preview</p>';
      return;
    }

    const lines = content.split('\n');
    const out = [];
    let inList = false;
    let listType = null; // 'ul' or 'ol'
    let listItems = [];

    function escapeHtml(str) {
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function formatInline(text) {
      return text
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    function closeList() {
      if (inList && listItems.length > 0) {
        const items = listItems.map(i => `<li>${formatInline(escapeHtml(i))}</li>`).join('');
        out.push(listType === 'ol' ? `<ol>${items}</ol>` : `<ul>${items}</ul>`);
        listItems = [];
        inList = false;
        listType = null;
      }
    }

    // Process each line in source order
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code fence (triple backticks)
      if (/^```/.test(line)) {
        closeList();
        const codeLines = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        const code = codeLines.join('\n');
        out.push(`<pre><code>${escapeHtml(code)}</code></pre>`);
        continue;
      }

      // Headers (# ## ### etc)
      const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headerMatch) {
        closeList();
        const level = headerMatch[1].length;
        const text = escapeHtml(headerMatch[2]);
        out.push(`<h${level}>${formatInline(text)}</h${level}>`);
        continue;
      }

      // Horizontal rule (---, ***, ___)
      if (/^[-_*]{3,}$/.test(line.trim())) {
        closeList();
        out.push('<hr>');
        continue;
      }

      // Unordered list (- * +)
      const ulMatch = line.match(/^\s*[-*+]\s+(.*)$/);
      if (ulMatch) {
        if (inList && listType !== 'ul') closeList();
        inList = true;
        listType = 'ul';
        listItems.push(ulMatch[1]);
        continue;
      }

      // Ordered list (1. 2. etc)
      const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
      if (olMatch) {
        if (inList && listType !== 'ol') closeList();
        inList = true;
        listType = 'ol';
        listItems.push(olMatch[1]);
        continue;
      }

      // Empty line
      if (/^\s*$/.test(line)) {
        closeList();
        out.push('<br>');
        continue;
      }

      // Regular paragraph line
      closeList();
      out.push(`<p>${formatInline(escapeHtml(line))}</p>`);
    }

    // Close any remaining open list at end
    closeList();

    const generatedHtml = out.join('\n');
    if (window.DEBUG_MODE) console.debug && console.debug('[editor] renderPreview generated HTML:', generatedHtml);
    if (this.elements.previewElement) this.elements.previewElement.innerHTML = generatedHtml;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.noteEditor = new NoteEditor();
  if (window.DEBUG_MODE) console.log && console.log('Note editor initialized');
});
