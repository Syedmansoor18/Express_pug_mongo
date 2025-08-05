const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Employee = require('./models/Employee');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware Setup ---
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- View Engine Setup ---
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// --- Database Connection ---
// --- Database Connection ---
mongoose.connect('mongodb://localhost:27017/employeeDB')
  .then(() => console.log('✅ MongoDB Connected to employeeDB'))
  .catch(err => console.error('❌ Connection Failed:', err));

// --- Routes ---

// Redirect root to the main employees list
app.get('/', (req, res) => {
  res.redirect('/employees');
});

// READ: Display all employees
app.get('/employees', async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.render('index', { employees });
  } catch (err) {
    res.status(500).send("Error fetching employees.");
  }
});

// Show form to create a new employee
app.get('/employees/new', (req, res) => {
  res.render('new-employee');
});

// CREATE: Handle new employee form submission
app.post('/employees/create', async (req, res) => {
  try {
    const newEmployee = new Employee(req.body);
    await newEmployee.save();
    res.redirect('/employees');
  } catch (err) {
    // Handle validation and unique constraint errors
    res.status(400).send(`Error creating employee: ${err.message}`);
  }
});

// Show form to edit an existing employee
app.get('/employees/edit/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    res.render('edit-employee', { employee });
  } catch (err) {
    res.status(500).send("Error finding employee to edit.");
  }
});

// UPDATE: Handle edit employee form submission
app.post('/employees/update/:id', async (req, res) => {
  try {
    await Employee.findByIdAndUpdate(req.params.id, req.body);
    res.redirect('/employees');
  } catch (err) {
    res.status(400).send(`Error updating employee: ${err.message}`);
  }
});

// DELETE: Delete an employee
app.get('/employees/delete/:id', async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.redirect('/employees');
  } catch (err) {
    res.status(500).send("Error deleting employee.");
  }
});

// --- Start the Server ---
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));