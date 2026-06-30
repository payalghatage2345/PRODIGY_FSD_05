const express = require('express');
const router = express.Router();
const { getStats, getAllUsers, deleteUser, getAllPosts, deletePost } = require('../controllers/adminController');
const { adminProtect } = require('../middleware/auth');

router.get('/stats', adminProtect, getStats);
router.get('/users', adminProtect, getAllUsers);
router.delete('/users/:id', adminProtect, deleteUser);
router.get('/posts', adminProtect, getAllPosts);
router.delete('/posts/:id', adminProtect, deletePost);

module.exports = router;
