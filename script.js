document.addEventListener('DOMContentLoaded', () => {
    const notesContainer = document.getElementById('notes-container');
    const newNoteBtn = document.getElementById('new-note-btn');
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2 id="modal-title">New Note</h2>
                <button class="close-btn" aria-label="Close">&times;</button>
            </div>
            <div class="modal-body">
                <input type="text" id="note-title" placeholder="Title">
                <textarea id="note-content" placeholder="What's on your mind?"></textarea>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cancel-btn">Cancel</button>
                <button class="btn btn-primary" id="save-btn">Save</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    let editingNoteId = null;

    const openModal = (note = null) => {
        if (note) {
            document.getElementById('modal-title').textContent = 'Edit Note';
            document.getElementById('note-title').value = note.title || '';
            document.getElementById('note-content').value = note.content || '';
            editingNoteId = note.id;
        } else {
            document.getElementById('modal-title').textContent = 'New Note';
            document.getElementById('note-title').value = '';
            document.getElementById('note-content').value = '';
            editingNoteId = null;
        }
        modal.style.display = 'flex';
    };

    const closeModal = () => {
        modal.style.display = 'none';
    };

    const saveNote = () => {
        const title = document.getElementById('note-title').value.trim();
        const content = document.getElementById('note-content').value.trim();
        if (!title && !content) return; // ignore empty

        const notes = JSON.parse(localStorage.getItem('notes') || '[]');
        const now = new Date().toISOString();

        if (editingNoteId) {
            const index = notes.findIndex(n => n.id === editingNoteId);
            if (index !== -1) {
                notes[index] = { ...notes[index], title, content, updatedAt: now };
            }
        } else {
            notes.push({
                id: Date.now().toString(),
                title,
                content,
                createdAt: now,
                updatedAt: now
            });
        }

        localStorage.setItem('notes', JSON.stringify(notes));
        renderNotes();
        closeModal();
    };

    const deleteNote = (id) => {
        if (!confirm('Delete this note?')) return;
        const notes = JSON.parse(localStorage.getItem('notes') || '[]');
        const filtered = notes.filter(n => n.id !== id);
        localStorage.setItem('notes', JSON.stringify(filtered));
        renderNotes();
    };

    const renderNotes = () => {
        const notes = JSON.parse(localStorage.getItem('notes') || '[]');
        // sort by updatedAt descending
        notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        notesContainer.innerHTML = '';

        if (notes.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.style.textAlign = 'center';
            emptyMsg.style.color = '#86868b';
            emptyMsg.style.padding = '40px 20px';
            emptyMsg.textContent = 'No notes yet. Tap + to create a new note.';
            notesContainer.appendChild(emptyMsg);
            return;
        }

        notes.forEach(note => {
            const noteCard = document.createElement('div');
            noteCard.className = 'note-card';
            noteCard.dataset.id = note.id;

            const formattedDate = new Date(note.updatedAt).toLocaleString(undefined, {
                dateStyle: 'short',
                timeStyle: 'short'
            });

            noteCard.innerHTML = `
                <div class="note-header">
                    <h3 class="note-title">${escapeHTML(note.title || 'Untitled')}</h3>
                    <div class="note-actions">
                        <button class="action-btn edit" aria-label="Edit note">✎</button>
                        <button class="action-btn delete" aria-label="Delete note">🗑</button>
                    </div>
                </div>
                <p class="note-content">${escapeHTML(note.content || '')}</p>
                <div class="note-footer">
                    <span class="note-timestamp">${formattedDate}</span>
                </div>
            `;

            noteCard.querySelector('.edit').addEventListener('click', (e) => {
                e.stopPropagation();
                openModal(note);
            });

            noteCard.querySelector('.delete').addEventListener('click', (e) => {
                e.stopPropagation();
                deleteNote(note.id);
            });

            // Optional: clicking card could open for edit (or just rely on edit btn)
            notesContainer.appendChild(noteCard);
        });
    };

    const escapeHTML = (str) => {
        return str.replace(/[&<>"']/g, function(tag) {
            const map = {
                '&': '&',
                '<': '<',
                '>': '>',
                '"': '"',
                "'": '&#039;'
            };
            return map[tag] || tag;
        });
    };

    // Event listeners
    newNoteBtn.addEventListener('click', () => openModal());
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('save-btn').addEventListener('click', saveNote);

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Initial render
    renderNotes();
});