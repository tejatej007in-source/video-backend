const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// All user routes are private
router.use(auth);

// @route   GET /api/users/search
// @desc    Search users
router.get('/search', userController.searchUsers);

// @route   PUT /api/users/status
// @desc    Update user status
router.put('/status', userController.updateStatus);

// @route   PUT /api/users/profile
// @desc    Update user profile
router.put('/profile', userController.updateProfile);

// @route   GET /api/users/:userId
// @desc    Get user by ID
router.get('/:userId', userController.getUserById);

module.exports = router;
