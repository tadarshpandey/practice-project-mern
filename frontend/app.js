/**
 * ----------------------------------------------------------------------------
 *  MERN BASICS - FRONTEND CONTROLLER (app.js)
 * ----------------------------------------------------------------------------
 *  This handles the logic and fetches data from the backend.
 *  - REACT (R) uses standard JS logic to talk to backend APIs.
 *  - In this practice file, we use clean Vanilla Javascript to implement
 *    these mechanisms so that you can see exactly how they work under the hood,
 *    without complex framework compilation.
 */

// 1. CONFIGURATION
// If running locally via local files or Live Server (port 5500), query the localhost backend.
// If deployed in production or served by port 5000, query the relative domain path.
const API_URL = window.location.protocol === 'file:' || window.location.port === '5500'
  ? 'http://localhost:5000/api/notes'
  : '/api/notes';

// 2. DOM ELEMENT SELECTORS
const notesList = document.getElementById('notes-list');
const notesLoader = document.getElementById('notes-loader');
const noteForm = document.getElementById('note-form');
const noteTitleInput = document.getElementById('note-title');
const noteContentInput = document.getElementById('note-content');
const serverStatus = document.getElementById('server-status');
const consoleLogs = document.getElementById('console-logs');

// 3. LOGGER SYSTEM
// This logs details directly to our visual console screen on the right.
function logConsole(type, message, details = null) {
  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0]; // E.g., "17:45:12"
  
  const entry = document.createElement('div');
  entry.className = `console-entry ${type}-entry`;
  
  let html = `<span class="log-time">[${timeStr}]</span> <strong>${message}</strong>`;
  
  if (details) {
    // If we have an object or code snippets, print them inside a formatted block
    const detailString = typeof details === 'object' 
      ? JSON.stringify(details, null, 2) 
      : details;
    html += `<span class="code-block">${detailString}</span>`;
  }
  
  entry.innerHTML = html;
  consoleLogs.appendChild(entry);
  
  // Auto-scroll console to the bottom
  consoleLogs.scrollTop = consoleLogs.scrollHeight;
}

// Clear visual console
function clearConsole() {
  consoleLogs.innerHTML = '';
  logConsole('info', 'Console cleared. Ready for new interactions!');
}

// 4. SERVER HEALTH AND CONNECTION CHECK
// Attempts to reach the backend to determine if the server is actively running.
async function checkServerStatus() {
  try {
    const res = await fetch(API_URL);
    if (res.ok) {
      setServerOnline(true);
      return true;
    }
  } catch (error) {
    setServerOnline(false);
    return false;
  }
}

function setServerOnline(isOnline) {
  const dot = serverStatus.querySelector('.status-dot');
  const text = serverStatus.querySelector('.status-text');
  
  if (isOnline) {
    dot.className = 'status-dot dot-online';
    text.innerText = 'Backend: Online (Port 5000)';
  } else {
    dot.className = 'status-dot dot-offline';
    text.innerText = 'Backend: Offline (Disconnected)';
  }
}

// 5. CRUD OPERATION 1: READ (GET ALL NOTES)
async function loadNotes() {
  notesLoader.style.display = 'block';
  notesList.innerHTML = '';
  
  // Log the outgoing fetch request details
  logConsole('send', '➡️ GET /api/notes', {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    url: API_URL
  });

  try {
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }

    const data = await response.json();
    setServerOnline(true);

    // Log the successful incoming server response
    logConsole('receive', `⬅️ HTTP ${response.status} OK — Received Notes Collection`, data);
    
    notesLoader.style.display = 'none';

    if (data.length === 0) {
      notesList.innerHTML = '<div class="loader">No documents found in database collection. Create one below!</div>';
      return;
    }

    // Render each note document inside a beautiful card container
    data.forEach(note => {
      const card = document.createElement('div');
      card.className = 'note-card';
      
      const createdDate = new Date(note.createdAt).toLocaleString();

      card.innerHTML = `
        <div class="note-card-header">
          <span class="note-card-title">${escapeHTML(note.title)}</span>
          <span class="note-card-date">${createdDate}</span>
        </div>
        <div class="note-card-content">${escapeHTML(note.content)}</div>
        <button class="btn-delete" onclick="deleteNote('${note.id}')" title="Delete note document">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      `;
      notesList.appendChild(card);
    });

  } catch (error) {
    notesLoader.style.display = 'none';
    setServerOnline(false);
    
    logConsole('error', '❌ GET Request Failed — Backend Server Offline', 
      `Reason: Connection refused at http://localhost:5000\n\n🎯 INSTRUCTION: Make sure you run 'node server.js' inside the backend folder to start the Express server!`
    );
    
    notesList.innerHTML = `
      <div class="loader" style="color: var(--color-danger); padding: 20px;">
        ⚠️ Failed to load notes.<br>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">
          Ensure the Express server is running on http://localhost:5000
        </span>
      </div>
    `;
  }
}

// 6. CRUD OPERATION 2: CREATE (POST NEW NOTE)
async function addNote(event) {
  event.preventDefault(); // Prevent standard browser page reload
  
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();
  
  if (!title || !content) return;

  const notePayload = { title, content };

  // Log the outgoing POST request details
  logConsole('send', '➡️ POST /api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: notePayload
  });

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notePayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }

    const newNote = await response.json();
    setServerOnline(true);

    // Log the successful response showing the created resource
    logConsole('receive', `⬅️ HTTP ${response.status} Created — Document inserted into Database`, newNote);

    // Reset input fields
    noteTitleInput.value = '';
    noteContentInput.value = '';

    // Reload the notes list to fetch updated collection
    loadNotes();

  } catch (error) {
    setServerOnline(false);
    logConsole('error', '❌ POST Request Failed', error.message);
  }
}

// 7. CRUD OPERATION 3: DELETE (DELETE NOTE BY ID)
async function deleteNote(id) {
  const deleteUrl = `${API_URL}/${id}`;

  // Log the outgoing DELETE request
  logConsole('send', `➡️ DELETE /api/notes/${id}`, {
    method: 'DELETE',
    url: deleteUrl
  });

  try {
    const response = await fetch(deleteUrl, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }

    const result = await response.json();
    setServerOnline(true);

    // Log the server deletion response
    logConsole('receive', `⬅️ HTTP ${response.status} OK — Document removed from Database`, result);

    // Reload list
    loadNotes();

  } catch (error) {
    setServerOnline(false);
    logConsole('error', '❌ DELETE Request Failed', error.message);
  }
}

// 8. INTERACTIVE VISUAL HOVER EFFECTS
// Highlighting flow diagram matching clicked component card
function focusComponent(type) {
  // Reset all flow steps styling
  document.querySelectorAll('.flow-step').forEach(step => {
    step.style.transform = 'scale(1)';
    step.style.boxShadow = 'none';
  });
  
  // Highlight specific diagram step
  let targetStep;
  let glowColor;

  if (type === 'm') { targetStep = document.querySelector('.mongo-step'); glowColor = 'var(--color-m)'; }
  else if (type === 'e') { targetStep = document.querySelector('.express-step'); glowColor = 'var(--color-e)'; }
  else if (type === 'r') { targetStep = document.querySelector('.react-step'); glowColor = 'var(--color-r)'; }
  
  if (targetStep) {
    targetStep.style.transform = 'scale(1.1)';
    targetStep.style.boxShadow = `0 0 15px ${glowColor}`;
    logConsole('info', `Focused on Component: ${type.toUpperCase()} Stack Layer. Notice how it fits in the bottom Data Flow Visualizer.`);
  }
}

// HELPER: Escape HTML to avoid XSS issues when rendering user notes
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 9. APP INITIALIZATION
window.addEventListener('DOMContentLoaded', async () => {
  logConsole('info', 'Frontend Initialized. Checking backend server connectivity...');
  
  // 1. Check server status on startup
  const isOnline = await checkServerStatus();
  
  if (isOnline) {
    logConsole('info', 'Backend Server found online! Loading collections...');
    loadNotes();
  } else {
    logConsole('error', '⚠️ Backend offline!', 'INSTRUCTION:\n1. Open your terminal\n2. Navigate to your backend directory\n3. Run: npm install\n4. Run: node server.js\nThen click "Refresh" or reload the browser!');
    notesLoader.innerText = 'Offline: Start backend server and reload browser.';
  }

  // 2. Attach submit event listener to create notes form
  noteForm.addEventListener('submit', addNote);
});
