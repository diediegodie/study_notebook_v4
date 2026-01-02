// Main JavaScript file - Core functionality

document.addEventListener('DOMContentLoaded', function() {
	// Initialize UI components
	initializeUI();

	// Set up event listeners
	setupEventListeners();

	// Sidebar is initialized in sidebar.js automatically
});

function initializeUI() {
 // Set current year in footer
 const footer = document.querySelector('.footer p');
 if (footer) {
 const currentYear = new Date().getFullYear();
 footer.textContent = `Local-first • Privacy-focused • Minimalist • ${currentYear}`;
 }
}

function setupEventListeners() {
 // Sidebar toggle is now handled by Sidebar module
 // This keeps backward compatibility
 
 // Create first note button - NOW REDIRECTS TO EDITOR
 const createNoteBtn = document.getElementById('create-first-note');
 if (createNoteBtn) {
 createNoteBtn.addEventListener('click', function() {
 window.location.href = '/notes/new';
 });
 }
 
 // Demo tabs
 const tabs = document.querySelectorAll('.tab');
 tabs.forEach(tab => {
 tab.addEventListener('click', function() {
 if (this.textContent === '+') {
 // Redirect to new note
 window.location.href = '/notes/new';
 return;
 }
 
 // Remove active class from all tabs
 tabs.forEach(t => t.classList.remove('active'));
 
 // Add active class to clicked tab
 this.classList.add('active');
 });
 });
}

// Global helper to navigate to note editor
window.navigateToNote = function(noteId = null) {
 if (noteId) {
 window.location.href = `/notes/${noteId}/edit`;
 } else {
 window.location.href = '/notes/new';
 }
};
