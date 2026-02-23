const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticateUser = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');

// Public routes
router.post('/api/signup', userController.signupPost);
router.post('/api/login', userController.loginPost);
router.post('/api/forgot-password', userController.forgotPassword);
router.post('/api/reset-password', userController.resetPassword);

// Protected routes
router.patch('/api/users/profile', authenticateUser, userController.updateProfile);

// Admin routes
router.get('/api/users', authenticateUser, isAdmin, userController.getAllUsers);
router.patch('/api/users/:id', authenticateUser, isAdmin, userController.updateUser);
router.delete('/api/users/:id', authenticateUser, isAdmin, userController.deleteUser);

module.exports = router;