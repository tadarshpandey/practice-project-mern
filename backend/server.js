/**
 * ----------------------------------------------------------------------------
 *  MERN BASICS - EXPRESS BACKEND SERVER (server.js)
 * ----------------------------------------------------------------------------
 *  This is the HEART of the backend! 
 *  - NODE.JS (N) executes this JavaScript code on the computer/server.
 *  - EXPRESS.JS (E) creates the web server, listens for requests, and manages APIs.
 * 
 *  Let's explore how it works step-by-step:
 */

// 1. IMPORT REQUIRED MODULES
// We import Express to create the server and CORS to allow frontend connections.
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// 2. INITIALIZE EXPRESS APPLICATION
// This creates our Express web application instance.
const app = express();
const PORT = process.env.PORT || 5000; // Dynamically set by cloud provider, default to 5000 locally

// 3. DEFINE PATHS
// We find where database.json is stored relative to this file.
const DB_PATH = path.join(__dirname, 'database.json');

// 4. MIDDLEWARE
// Middleware are functions that process incoming requests BEFORE they hit our API endpoints.

// CORS (Cross-Origin Resource Sharing): 
// By default, modern browsers block frontend apps (running on e.g. port 5500 or 3000) 
// from requesting data from a backend server running on another port (5000). 
// CORS allows secure, cross-origin communication.
app.use(cors());

// express.json(): 
// When the frontend sends a POST request with JSON data in the body, 
// this middleware parses the raw text stream into a neat JavaScript object (req.body).
app.use(express.json());

// 5. DATABASE HELPERS (MOCKING MONGODB)
// In a full MERN app, we'd use 'mongoose' to read/write to a MongoDB Database.
// Here, we simulate MongoDB collections using a JSON file.

// READ: Load notes from file
const readDatabase = () => {
  try {
    const rawData = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Database Read Error:", error);
    return []; // Return empty array if file is missing or corrupted
  }
};

// WRITE: Save notes back to file
const writeDatabase = (data) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Database Write Error:", error);
  }
};


// 6. API ENDPOINTS (THE ROUTING SYSTEM)
// These routes process the HTTP CRUD requests from the frontend client.

/**
 * [READ] Endpoint: GET /api/notes
 * Retrieves all notes.
 * Analogy in real MongoDB: db.collection("notes").find()
 */
app.get('/api/notes', (req, res) => {
  console.log("📥 GET Request Received - Fetching all notes");
  const notes = readDatabase();
  // Respond with a 200 OK status code and the list of notes as JSON
  res.status(200).json(notes);
});

/**
 * [CREATE] Endpoint: POST /api/notes
 * Adds a new note to the database.
 * Analogy in real MongoDB: db.collection("notes").insertOne(newNote)
 */
app.post('/api/notes', (req, res) => {
  console.log("📥 POST Request Received - Creating a new note", req.body);
  
  const { title, content } = req.body;

  // Simple validation to ensure data exists
  if (!title || !content) {
    return res.status(400).json({ error: "Title and Content are required!" });
  }

  const notes = readDatabase();

  // Create a new note document structure
  const newNote = {
    id: Date.now().toString(), // Generates a unique string ID using timestamp
    title: title,
    content: content,
    createdAt: new Date().toISOString()
  };

  // Push into our list (MongoDB equivalent: inserting a document)
  notes.push(newNote);
  writeDatabase(notes);

  // Respond with a 201 Created status code and the newly created note object
  res.status(201).json(newNote);
});

/**
 * [DELETE] Endpoint: DELETE /api/notes/:id
 * Removes a note from the database based on its unique ID.
 * Analogy in real MongoDB: db.collection("notes").deleteOne({ _id: id })
 */
app.delete('/api/notes/:id', (req, res) => {
  const noteId = req.params.id;
  console.log(`📥 DELETE Request Received - Deleting note with ID: ${noteId}`);

  let notes = readDatabase();
  const noteExists = notes.some(note => note.id === noteId);

  if (!noteExists) {
    return res.status(404).json({ error: "Note not found!" });
  }

  // Filter out the note (retains all notes EXCEPT the matching ID)
  notes = notes.filter(note => note.id !== noteId);
  writeDatabase(notes);

  // Respond with a 200 OK and a success message
  res.status(200).json({ message: "Note deleted successfully!", id: noteId });
});


// 6.5 SERVE FRONTEND STATIC FILES
// In production, the backend server will also host and serve our frontend files.
// When someone visits the root URL, Express will serve index.html from the frontend folder.
app.use(express.static(path.join(__dirname, '../frontend')));


// 7. START LISTENING TO INCOMING TRAFFIC
// We start our web server. Once running, it will wait for the browser to visit or fetch API.
app.listen(PORT, () => {
  console.log("==================================================");
  console.log(`🚀 MERN BACKEND SERVER RUNNING AT: http://localhost:${PORT}`);
  console.log(`📁 Mock Database File: ${DB_PATH}`);
  console.log("==================================================");
  console.log("Press Ctrl+C to stop the backend server anytime.\n");
});
