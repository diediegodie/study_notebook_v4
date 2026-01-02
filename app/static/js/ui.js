// UI utility functions

const UI = {
    /**
     * Show a notification message
     * @param {string} message - The message to display
     * @param {string} type - 'success', 'error', or 'info'
     * @param {number} duration - Duration in milliseconds
     */
    showNotification: function(message, type = 'info', duration = 3000) {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        // Add to DOM
        document.body.appendChild(notification);
        
        // Remove after duration
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, duration);
    },
    
    /**
     * Toggle loading state on an element
     * @param {HTMLElement} element - The element to show loading on
     * @param {boolean} isLoading - Whether to show loading state
     */
    setLoading: function(element, isLoading) {
        if (isLoading) {
            const originalText = element.textContent;
            element.dataset.originalText = originalText;
            element.textContent = 'Loading...';
            element.disabled = true;
            element.classList.add('loading');
        } else {
            if (element.dataset.originalText) {
                element.textContent = element.dataset.originalText;
            }
            element.disabled = false;
            element.classList.remove('loading');
        }
    },
    
    /**
     * Format date to readable string
     * @param {Date|string} date - Date to format
     * @returns {string} Formatted date
     */
    formatDate: function(date) {
        const d = new Date(date);
        return d.toLocaleDateString('pt-BR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}
