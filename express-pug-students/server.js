const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware Setup ---
// To parse form data from POST requests
app.use(express.urlencoded({ extended: true }));
// To serve static files like CSS from the 'public' directory
app.use(express.static('public'));

// --- View Engine Setup ---
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// --- Database Connection ---
mongoose.connect('mongodb://localhost:27017/studentDB')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ Connection Failed:', err));

// --- Routes ---

// READ: Display all students on the homepage
app.get('/', async (req, res) => {
  try {
    const students = await Student.find();
    res.render('index', { students });
  } catch (err) {
    console.error(err);
    res.send("Error fetching students.");
  }
});

// Display form to create a new student
app.get('/new', (req, res) => {
  res.render('new');
});

// CREATE: Handle the form submission to create a new student
app.post('/create', async (req, res) => {
  try {
    await Student.create(req.body);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send("Error creating student.");
  }
});

// Display form to edit an existing student
app.get('/edit/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    res.render('edit', { student });
  } catch (err) {
    console.error(err);
    res.send("Error finding student to edit.");
  }
});

// UPDATE: Handle the form submission to update a student
app.post('/update/:id', async (req, res) => {
  try {
    await Student.findByIdAndUpdate(req.params.id, req.body);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send("Error updating student.");
  }
});

// DELETE: Delete a student
app.get('/delete/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send("Error deleting student.");
  }
});

// --- Start the Server ---
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));