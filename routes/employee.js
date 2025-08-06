const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const employeeController = require('../controllers/employeeController');
const { employeeAuth, employeeWebAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// 14. Employee Login
router.post('/login', 
    [
        body('username').notEmpty().withMessage('Username or email is required'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    employeeController.login
);

// 15. Employee Profile (API)
router.get('/profile', employeeAuth, employeeController.getProfile);

// 15b. Employee Profile Page (Web)
router.get('/profile-page', employeeWebAuth, employeeController.getProfilePage);

// Employee Dashboard View
router.get('/dashboard', employeeWebAuth, employeeController.getDashboard);

// 16. Change Password
router.put('/change-password', 
    employeeAuth,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
    ],
    employeeController.changePassword
);

// 17. Forgot Password
router.post('/forgot-password',
    [
        body('email').isEmail().withMessage('Please provide a valid email')
    ],
    employeeController.forgotPassword
);

// Get Employee Dashboard Info
router.get('/dashboard-data', employeeAuth, employeeController.getDashboardData);

// Update Employee Profile (enhanced)
router.put('/update-profile', 
    employeeAuth,
    upload.single('image'),
    [
        body('username').optional().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').optional().isEmail().withMessage('Please provide a valid email'),
        body('firstName').optional().notEmpty().withMessage('First name is required'),
        body('lastName').optional().notEmpty().withMessage('Last name is required'),
        body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
        body('address').optional().notEmpty().withMessage('Address is required'),
        body('emergencyContact').optional().notEmpty().withMessage('Emergency contact is required'),
        body('emergencyPhone').optional().isMobilePhone().withMessage('Please provide a valid emergency phone number')
    ],
    employeeController.updateProfile
);

module.exports = router;
