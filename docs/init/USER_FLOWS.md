# User Flows

## Create New Note

1. User clicks on a folder in the sidebar OR the “+ New Note” button.
    
2. A clean editor appears in the center.
    
3. User types the title (first line as `# Title`).
    
4. User types the content.
    
5. Auto-save occurs every 2 seconds or manually via **Ctrl+S**.
    

### Improvements and Points of Attention

- Add **title validation** (avoid duplicates in the same folder).
    
- Provide **visual feedback** for auto-save (e.g., “Saved ✓”).
    
- Ensure **rollback** if save fails.
    
- Allow **customizable auto-save interval**.
    

## Search Note

1. User types in the search bar (top).
    
2. Results appear in real time.
    
3. User clicks on a result.
    
4. Note opens in the editor.
    

### Improvements and Points of Attention

- Add **fuzzy search** to handle typos.
    
- Provide **filters** (date, folder, tag).
    
- Highlight **search terms** inside results.
    
- Cache **recent searches** for faster access.
    

## Add Tag

1. User selects text in the editor.
    
2. Clicks the “Tag” button in the toolbar.
    
3. Selects an existing tag or creates a new one.
    
4. Tag is added to the text as `#tag`.
    

### Improvements and Points of Attention

- Ensure **consistent tag formatting**.
    
- Provide **tag suggestions** based on previous usage.
    
- Allow **bulk tagging** for multiple notes.
    
- Add **tag management panel** (rename, delete, merge).
    

## Organize into Folders

1. Drag a note from the list and drop it into a folder.
    
2. OR right-click → “Move to…” → Select folder.
    
3. `.md` file is moved in the filesystem.
    
4. Database is updated.
    

### Improvements and Points of Attention

- Add **confirmation dialog** for destructive moves.
    
- Ensure **atomic operations** (file + DB update together).
    
- Provide **undo option** for accidental moves.
    
- Support **multi-select drag & drop**.
    

## Basic Formatting

1. User selects text.
    
2. Toolbar shows: **B** (bold), _I_ (italic), _U_ (underline).
    
3. OR shortcuts: Ctrl+B, Ctrl+I, Ctrl+U.
    
4. Formatting applied in Markdown: `**text**`, `*text*`.
    

### Improvements and Points of Attention

- Add **preview mode** to confirm formatting.
    
- Provide **extended formatting options** (lists, quotes, code blocks).
    
- Ensure **keyboard shortcuts** work across platforms.
    
- Add **highlight colors** for emphasis.
    

## Google Drive Backup (Optional)

1. User clicks “Settings” → “Connect Google Drive”.
    
2. Logs in once.
    
3. App creates folder “BlocoNotasTunado” in Drive.
    
4. Syncs automatically every hour.
    

### Improvements and Points of Attention

- Provide **manual backup option**.
    
- Add **sync status indicator** (last sync time, errors).
    
- Ensure **conflict resolution** (local vs remote changes).
    
- Respect **API quotas and rate limits**.