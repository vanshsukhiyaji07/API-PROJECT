const express = require('express');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { adminAuth, adminWebAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Admin = require('../models/Admin');
const { sendPasswordResetEmail } = require('../utils/email');

// 1. Admin Registration
router.post('/register', 
    upload.single('image'),
    [
        body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').isEmail().withMessage('Please provide a valid email'),
        body('firstName').notEmpty().withMessage('First name is required'),
        body('lastName').notEmpty().withMessage('Last name is required'),
        body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    adminController.register
);

// 2. Admin Login
router.post('/login', 
    [
        body('username').notEmpty().withMessage('Username or email is required'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    adminController.login
);

// 3. Get Admin Profile (API)
router.get('/profile', adminAuth, adminController.getProfile);

// 3b. Admin Profile Page (Web)
router.get('/profile-page', adminWebAuth, adminController.getProfilePage);

// Admin Dashboard View
router.get('/dashboard', adminWebAuth, adminController.getDashboard);

// 4. Change Password
router.put('/change-password', 
    adminAuth,
    [
        body('currentPassword').notEmpty().withMessage('Current password is required'),
        body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
    ],
    adminController.changePassword
);

// 4.1. Update Admin Profile
router.put('/update-profile',
    adminAuth,
    upload.single('image'),
    [
        body('username').optional().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').optional().isEmail().withMessage('Please provide a valid email'),
        body('firstName').optional().notEmpty().withMessage('First name is required'),
        body('lastName').optional().notEmpty().withMessage('Last name is required'),
        body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number')
    ],
    adminController.updateProfile
);

// 5. Forgot Password
router.post('/forgot-password',
    [
        body('email').isEmail().withMessage('Please provide a valid email')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email } = req.body;

            const admin = await Admin.findOne({ email });
            if (!admin) {
                return res.status(404).json({ message: 'Admin with this email not found' });
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            admin.resetPasswordToken = resetToken;
            admin.resetPasswordExpires = Date.now() + 3600000; // 1 hour

            await admin.save();

            await sendPasswordResetEmail(admin, resetToken);

            res.json({ message: 'Password reset email sent successfully' });
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }
);

// 6. Add Manager
router.post('/add-manager',
    adminAuth,
    upload.single('image'),
    [
        body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
        body('email').isEmail().withMessage('Please provide a valid email'),
        body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    adminController.createManager
);

// 11. Get All Managers
router.get('/managers', adminAuth, adminController.getManagers);

// 12. Delete/Deactivate Manager
router.put('/manager/:id/toggle-status', adminAuth, adminController.toggleManagerStatus);

// 19. View All Employees
router.get('/employees', adminAuth, adminController.getEmployees);

// 20. Delete/Deactivate Employee
router.put('/employee/:id/toggle-status', adminAuth, adminController.toggleEmployeeStatus);

module.exports = router;
