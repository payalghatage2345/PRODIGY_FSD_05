const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const User = require('../models/User');

const populatePost = (query) =>
  query
    .populate('author', 'name profileImage email')
    .populate({
      path: 'comments',
      populate: { path: 'user', select: 'name profileImage' },
      options: { sort: { createdAt: -1 } },
    });

// @desc    Get home feed (posts from followed users + own)
// @route   GET /api/posts/feed
// @access  Private
const getFeed = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = [...currentUser.following, req.user._id];

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await populatePost(
      Post.find({ author: { $in: following } }).sort({ createdAt: -1 }).skip(skip).limit(limit)
    );

    const total = await Post.countDocuments({ author: { $in: following } });

    res.json({ success: true, posts, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (explore)
// @route   GET /api/posts
// @access  Private
const getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const posts = await populatePost(Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit));
    const total = await Post.countDocuments();

    res.json({ success: true, posts, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Private
const getPost = async (req, res, next) => {
  try {
    const post = await populatePost(Post.findById(req.params.id));
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @desc    Create post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { caption, imageUrl } = req.body;
    if (!caption) return res.status(400).json({ success: false, message: 'Caption is required' });

    const post = await Post.create({ author: req.user._id, caption, imageUrl: imageUrl || '' });
    const populated = await populatePost(Post.findById(post._id));

    res.status(201).json({ success: true, message: 'Post created successfully', post: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this post' });
    }

    const { caption, imageUrl } = req.body;
    if (caption !== undefined) post.caption = caption;
    if (imageUrl !== undefined) post.imageUrl = imageUrl;
    await post.save();

    const populated = await populatePost(Post.findById(post._id));
    res.json({ success: true, message: 'Post updated successfully', post: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const isOwner = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.isAdmin;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    await Comment.deleteMany({ post: post._id });
    await Notification.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Like / Unlike post
// @route   PUT /api/posts/:id/like
// @access  Private
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
      // Notify author (not self)
      if (post.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.author,
          sender: req.user._id,
          type: 'like',
          post: post._id,
          message: `${req.user.name} liked your post`,
        });
      }
    }

    await post.save();
    res.json({ success: true, likes: post.likes, isLiked: !isLiked });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text is required' });

    const comment = await Comment.create({ post: post._id, user: req.user._id, text });
    post.comments.push(comment._id);
    await post.save();

    const populated = await comment.populate('user', 'name profileImage');

    // Notify author (not self)
    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: 'comment',
        post: post._id,
        message: `${req.user.name} commented on your post`,
      });
    }

    res.status(201).json({ success: true, comment: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment
// @route   DELETE /api/posts/:postId/comments/:commentId
// @access  Private
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.isAdmin;
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await Post.findByIdAndUpdate(req.params.postId, { $pull: { comments: comment._id } });
    await Comment.findByIdAndDelete(req.params.commentId);

    res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFeed, getAllPosts, getPost, createPost, updatePost, deletePost, likePost, addComment, deleteComment };
