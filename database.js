// Database.js - LocalStorage Database Management
// This provides a simple database layer using browser localStorage

const MRSDatabase = {
    // Initialize database
    init() {
        if (!localStorage.getItem('mrs_contacts')) {
            localStorage.setItem('mrs_contacts', JSON.stringify([]));
        }
        if (!localStorage.getItem('mrs_settings')) {
            localStorage.setItem('mrs_settings', JSON.stringify({
                initialized: true,
                createdAt: new Date().toISOString()
            }));
        }
    },

    // Save contact form submission
    saveContact(contactData) {
        try {
            const contacts = this.getAllContacts();
            const newContact = {
                id: this.generateId(),
                ...contactData,
                submittedAt: new Date().toISOString(),
                status: 'new'
            };
            contacts.push(newContact);
            localStorage.setItem('mrs_contacts', JSON.stringify(contacts));
            return { success: true, data: newContact };
        } catch (error) {
            console.error('Error saving contact:', error);
            return { success: false, error: error.message };
        }
    },

    // Get all contacts
    getAllContacts() {
        try {
            const contacts = localStorage.getItem('mrs_contacts');
            return contacts ? JSON.parse(contacts) : [];
        } catch (error) {
            console.error('Error retrieving contacts:', error);
            return [];
        }
    },

    // Get contact by ID
    getContactById(id) {
        const contacts = this.getAllContacts();
        return contacts.find(contact => contact.id === id);
    },

    // Update contact status
    updateContactStatus(id, status) {
        try {
            const contacts = this.getAllContacts();
            const index = contacts.findIndex(contact => contact.id === id);
            if (index !== -1) {
                contacts[index].status = status;
                contacts[index].updatedAt = new Date().toISOString();
                localStorage.setItem('mrs_contacts', JSON.stringify(contacts));
                return { success: true, data: contacts[index] };
            }
            return { success: false, error: 'Contact not found' };
        } catch (error) {
            console.error('Error updating contact:', error);
            return { success: false, error: error.message };
        }
    },

    // Delete contact
    deleteContact(id) {
        try {
            let contacts = this.getAllContacts();
            contacts = contacts.filter(contact => contact.id !== id);
            localStorage.setItem('mrs_contacts', JSON.stringify(contacts));
            return { success: true };
        } catch (error) {
            console.error('Error deleting contact:', error);
            return { success: false, error: error.message };
        }
    },

    // Get contacts count
    getContactsCount() {
        return this.getAllContacts().length;
    },

    // Get recent contacts (last N)
    getRecentContacts(limit = 10) {
        const contacts = this.getAllContacts();
        return contacts
            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
            .slice(0, limit);
    },

    // Search contacts
    searchContacts(query) {
        const contacts = this.getAllContacts();
        const lowerQuery = query.toLowerCase();
        return contacts.filter(contact => 
            contact.name.toLowerCase().includes(lowerQuery) ||
            contact.email.toLowerCase().includes(lowerQuery) ||
            contact.subject.toLowerCase().includes(lowerQuery) ||
            contact.message.toLowerCase().includes(lowerQuery)
        );
    },

    // Generate unique ID
    generateId() {
        return 'contact_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    // Export data (for backup)
    exportData() {
        return {
            contacts: this.getAllContacts(),
            settings: JSON.parse(localStorage.getItem('mrs_settings')),
            exportedAt: new Date().toISOString()
        };
    },

    // Import data (for restore)
    importData(data) {
        try {
            if (data.contacts) {
                localStorage.setItem('mrs_contacts', JSON.stringify(data.contacts));
            }
            if (data.settings) {
                localStorage.setItem('mrs_settings', JSON.stringify(data.settings));
            }
            return { success: true };
        } catch (error) {
            console.error('Error importing data:', error);
            return { success: false, error: error.message };
        }
    },

    // Clear all data
    clearAll() {
        try {
            localStorage.removeItem('mrs_contacts');
            localStorage.removeItem('mrs_settings');
            this.init();
            return { success: true };
        } catch (error) {
            console.error('Error clearing data:', error);
            return { success: false, error: error.message };
        }
    },

    // Get statistics
    getStats() {
        const contacts = this.getAllContacts();
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        return {
            total: contacts.length,
            today: contacts.filter(c => new Date(c.submittedAt) >= today).length,
            thisWeek: contacts.filter(c => new Date(c.submittedAt) >= thisWeek).length,
            thisMonth: contacts.filter(c => new Date(c.submittedAt) >= thisMonth).length,
            new: contacts.filter(c => c.status === 'new').length,
            processed: contacts.filter(c => c.status === 'processed').length
        };
    }
};

// Initialize database on load
MRSDatabase.init();

// Make it available globally
window.MRSDatabase = MRSDatabase;

// Console helper for viewing data
console.log('%c MRS Database Ready ', 'background: #00d4ff; color: #000; font-weight: bold; padding: 5px;');
console.log('Use MRSDatabase.getAllContacts() to view all submissions');
console.log('Use MRSDatabase.getStats() to view statistics');
