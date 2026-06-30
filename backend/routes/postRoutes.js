const express = require('express');
const router = express.Router();
const {
  getFeed, getAllPosts, getPost, createPost, updatePost, deletePost, likePost, addComment, deleteComment
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');

router.get('/feed', protect, getFeed);
router.get('/', protect, getAllPosts);
router.post('/', protect, createPost);
router.get('/:id', protect, getPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/like', protect, likePost);
router.post('/:id/comments', protect, addComment);
router.delete('/:postId/comments/:commentId', protect, deleteComment);

module.exports = router;
