const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile, followUser, searchUsers, getSuggestions } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestions);
router.put('/profile', protect, updateProfile);
router.get('/:id', protect, getUserProfile);
router.put('/:id/follow', protect, followUser);

module.exports = router;
