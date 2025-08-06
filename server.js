const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import database configuration
require('./config/database');

// Import passport configuration
require('./config/passport');

// Import routes
const adminRoutes = require('./routes/admin');
const managerRoutes = require('./routes/manager');
const employeeRoutes = require('./routes/employee');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/employee', employeeRoutes);

// Dashboard routes for direct access
app.get('/admin-dashboard', (req, res) => {
    console.log('ADMIN DASHBOARD req.user:', req.user);
    if (!req.user || req.user.role !== 'admin') {
        return res.redirect('/');
    }
    // You may want to fetch managers, employees, and stats here as in the API route
    res.render('admin-dashboard', { admin: req.user, managers: [], employees: [], stats: {} });
});

app.get('/manager/dashboard', (req, res) => {
    console.log('MANAGER DASHBOARD req.user:', req.user);
    if (!req.user || req.user.role !== 'manager') {
        return res.redirect('/');
    }
    // You may want to fetch employees and stats here as in the API route
    res.render('manager-dashboard', { manager: req.user, employees: [], stats: {} });
});

app.get('/employee/dashboard', (req, res) => {
    console.log('EMPLOYEE DASHBOARD req.user:', req.user);
    if (!req.user || req.user.role !== 'employee') {
        return res.redirect('/');
    }
    res.render('employee-dashboard', { employee: req.user });
});

// Universal dashboard redirect based on user role
app.get('/dashboard', (req, res) => {
    console.log('UNIVERSAL DASHBOARD req.user:', req.user);
    if (!req.user) {
        return res.redirect('/');
    }
    if (req.user.role === 'admin') {
        return res.redirect('/admin/dashboard');
    } else if (req.user.role === 'manager') {
        return res.redirect('/manager/dashboard');
    } else if (req.user.role === 'employee') {
        return res.redirect('/employee/dashboard');
    } else {
        return res.redirect('/');
    }
});

// Home route - redirect to login
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Documentation/API routes page
app.get('/docs', (req, res) => {
    res.render('index', { title: 'Admin Manager Employee Portal - API Documentation' });
});

// Login page route
app.get('/login', (req, res) => {
    res.render('login', { title: 'Login - Admin Manager Employee Portal', error: null });
});

// Login form submission
app.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        if (!username || !password || !role) {
            return res.render('login', { 
                title: 'Login - Admin Manager Employee Portal', 
                error: 'All fields are required' 
            });
        }

        let user = null;
        let Model = null;
        
        // Determine which model to use based on role
        if (role === 'admin') {
            const Admin = require('./models/Admin');
            Model = Admin;
        } else if (role === 'manager') {
            const Manager = require('./models/Manager');
            Model = Manager;
        } else if (role === 'employee') {
            const Employee = require('./models/Employee');
            Model = Employee;
        } else {
            return res.render('login', { 
                title: 'Login - Admin Manager Employee Portal', 
                error: 'Invalid role selected' 
            });
        }

        // Find user by username or email
        user = await Model.findOne({
            $or: [{ username }, { email: username }],
            ...(role !== 'admin' && { isActive: true })
        });

        if (!user) {
            return res.render('login', { 
                title: 'Login - Admin Manager Employee Portal', 
                error: 'Invalid credentials' 
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.render('login', { 
                title: 'Login - Admin Manager Employee Portal', 
                error: 'Invalid credentials' 
            });
        }

        // Create session
        req.session.user = {
            id: user._id,
            username: user.username,
            email: user.email,
            role: role
        };

        // Redirect to appropriate dashboard
        res.redirect(`/api/${role}/dashboard`);
    } catch (error) {
        console.error('Login error:', error);
        res.render('login', { 
            title: 'Login - Admin Manager Employee Portal', 
            error: 'Server error occurred' 
        });
    }
});

// Logout route
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/login');
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).send('<h1 style="text-align:center;margin-top:20vh;">Route not found</h1>');
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = 9000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
