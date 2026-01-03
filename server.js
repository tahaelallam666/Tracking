const express = require('express');
const app = express();
const bodyParser = require('body-parser'); // Parse form data
const fs = require('fs');                  // File system (read/write files)
const path = require('path');              // Handle file paths
const port = 8080;

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));     // Parse form data
app.use(bodyParser.json());  

const DATA_FILE = path.join(__dirname, 'data', 'entries.json');

function readEntries() {
  try {
    // If file doesn't exist, return empty array
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    // Read the file and convert JSON to JavaScript array
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading entries:', error);
    return []; // Return empty array if error
  }
}

// Function to WRITE entries to the JSON file
function writeEntries(entries) {
  try {
    // Create 'data' folder if it doesn't exist
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    // Convert array to JSON and save to file
    fs.writeFileSync(DATA_FILE, JSON.stringify(entries, null, 2));
  } catch (error) {
    console.error('Error writing entries:', error);
  }
}

app.use('/public', express.static('public'));

app.get('/', (req, res) => {
  const entries = readEntries();
  // Reverse so newest entries appear first
  res.render('index', { entries: entries.reverse() });
});

app.get('/new', (req, res) => {
  res.render('new', { title: "New Entry", page: "new" });
});

app.post('/add', (req, res) => {
  // Get data from the form
  const { title, description, snippet, tags } = req.body;
  
  // Read existing entries
  const entries = readEntries();
  
  // Create new entry object
  const newEntry = {
    id: Date.now(),                          // Unique ID using timestamp
    title: title || 'Untitled Entry',        // Use 'Untitled' if empty
    description: description || '',
    snippet: snippet || '',
    tags: tags || '',
    date: new Date().toISOString()           // Current date and time
  };
  
  // Add new entry to array and save
  entries.push(newEntry);
  writeEntries(entries);
  
  // Redirect back to home page
  res.redirect('/');
});

app.post('/delete/:id', (req, res) => {
  const entryId = parseInt(req.params.id, 10);

  const entries = readEntries();
  const updatedEntries = entries.filter(entry => entry.id !== entryId);
  writeEntries(updatedEntries);

  res.json({ success: true });
});

app.get('/stats', (req, res) => {
  const entries = readEntries();
  
  // Calculate statistics
  const stats = {
    totalEntries: entries.length,                          // Total count
    totalSnippets: entries.filter(e => e.snippet).length,  // Entries with code
    recentEntries: entries.slice(-7).reverse()             // Last 7 entries
  };
  
  res.render('stats', { stats, entries: entries.reverse() });
});


// Start Server
app.listen(port, () => {
  console.log(`Message Board running at http://localhost:${port}`);
});

