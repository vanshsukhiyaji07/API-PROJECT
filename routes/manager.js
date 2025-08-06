const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const managerController = require('../controllers/managerController');
const { managerAuth, managerWebAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// 7. Manager Login
router.post('/login', 
    [
        body('username').notEmpty().withMessage('Username or email is required'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    managerController.login
);

// 8. Manager Profile (API)
router.get('/profile', managerAuth, managerController.getProfile);

// 8b. Manager Profile Page (Web)
router.get('/profile-page', managerWebAuth, managerController.getProfilePage);

// Manager Dashboard View
router.get('/dashboard', managerWebAuth, managerController.getDashboard);

// 9. Change Password
router.put('/change-password', 
    managerAuth,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
    ],
    managerController.changePassword
);

// 9.1. Update Manager Profile
router.put('/update-profile',
    managerAuth,
    upload.single('image'),
    [
        body('username').optional().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').optional().isEmail().withMessage('Please provide a valid email'),
        body('firstName').optional().notEmpty().withMessage('First name is required'),
        body('lastName').optional().notEmpty().withMessage('Last name is required'),
        body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
        body('department').optional().notEmpty().withMessage('Department is required')
    ],
    managerController.updateProfile
);

// 10. Forgot Password
router.post('/forgot-password',
    [
        body('email').isEmail().withMessage('Please provide a valid email')
    ],
    managerController.forgotPassword
);

// 13. Add Employee by Manager
router.post('/add-employee',
    managerAuth,
    upload.single('image'),
    [
        body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').isEmail().withMessage('Please provide a valid email'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('firstName').notEmpty().withMessage('First name is required'),
        body('lastName').notEmpty().withMessage('Last name is required'),
        body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
        body('position').notEmpty().withMessage('Position is required'),
        body('department').notEmpty().withMessage('Department is required'),
        body('salary').isNumeric().withMessage('Salary must be a number')
    ],
    managerController.addEmployee
);

// 18. View All Employees (by Manager)
router.get('/employees', managerAuth, managerController.getEmployees);

// 12.1. Update Employee Data (Manager)
router.put('/employee/:id/update',
    managerAuth,
    upload.single('image'),
    [
        body('username').optional().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').optional().isEmail().withMessage('Please provide a valid email'),
        body('firstName').optional().notEmpty().withMessage('First name is required'),
        body('lastName').optional().notEmpty().withMessage('Last name is required'),
        body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
        body('department').optional().notEmpty().withMessage('Department is required'),
        body('position').optional().notEmpty().withMessage('Position is required'),
        body('salary').optional().isNumeric().withMessage('Salary must be a number'),
        body('address').optional().notEmpty().withMessage('Address is required')
    ],
    managerController.updateEmployee
);

// 13. Toggle Employee Status (Manager can activate/deactivate their employees)
router.patch('/employee/:id/toggle-status', managerAuth, managerController.toggleEmployeeStatus);

// Get Manager Statistics
router.get('/stats', managerAuth, managerController.getStats);

module.exports = router;
