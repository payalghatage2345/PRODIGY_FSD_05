import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { getAvatarUrl, getErrorMessage } from '../../utils/helpers';
import { format } from 'timeago.js';
import {
  FiHeart, FiMessageCircle, FiMoreHorizontal, FiTrash2, FiEdit2, FiSend
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import toast from 'react-hot-toast';
import EditPostModal from './EditPostModal';

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const isLiked = likes.some(id => (id._id || id) === user?._id);
  const isOwner = (post.author?._id || post.author) === user?._id;

  const handleLike = async () => {
    try {
      setLikeAnim(true);
      setTimeout(() => setLikeAnim(false), 300);
      const res = await api.put(`/posts/${post._id}/like`);
      setLikes(res.data.likes);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      setSubmittingComment(true);
      const res = await api.post(`/posts/${post._id}/comments`, { text: commentText });
      setComments(prev => [...prev, res.data.comment]);
      setCommentText('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/${post._id}/comments/${commentId}`);
      setComments(prev => prev.filter(c => (c._id || c) !== commentId));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Post deleted');
      onDelete?.(post._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setShowMenu(false);
  };

  return (
    <>
      <div className="card mb-4 fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/profile/${post.author?._id}`)}>
            <img src={getAvatarUrl(post.author?.profileImage, post.author?.name)}
              alt={post.author?.name} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <p className="font-semibold text-sm text-gray-900">{post.author?.name}</p>
              <p className="text-xs text-gray-500">{format(post.createdAt)}</p>
            </div>
          </div>
          {(isOwner || user?.isAdmin) && (
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-gray-500 hover:text-gray-700 rounded-full">
                <FiMoreHorizontal size={20} />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-10 min-w-[140px]">
                  {isOwner && (
                    <button onClick={() => { setShowEditModal(true); setShowMenu(false); }}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full">
                      <FiEdit2 size={14} /> Edit
                    </button>
                  )}
                  <button onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 w-full">
                    <FiTrash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Image */}
        {post.imageUrl && (
          <div className="w-full bg-black">
            <img src={post.imageUrl} alt="Post" className="w-full max-h-[500px] object-contain"
              onError={e => { e.target.style.display = 'none'; }} />
          </div>
        )}

        {/* Actions */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-4 mb-3">
            <button onClick={handleLike}
              className={`transition-transform ${likeAnim ? 'like-animation' : ''}`}>
              {isLiked
                ? <FaHeart size={24} className="text-red-500" />
                : <FiHeart size={24} className="text-gray-700 hover:text-red-500 transition-colors" />
              }
            </button>
            <button onClick={() => setShowComments(!showComments)} className="text-gray-700 hover:text-gray-900">
              <FiMessageCircle size={24} />
            </button>
          </div>

          {/* Likes count */}
          {likes.length > 0 && (
            <p className="font-semibold text-sm mb-2">
              {likes.length} {likes.length === 1 ? 'like' : 'likes'}
            </p>
          )}

          {/* Caption */}
          <p className="text-sm text-gray-900">
            <Link to={`/profile/${post.author?._id}`} className="font-semibold mr-2 hover:underline">
              {post.author?.name}
            </Link>
            {post.caption}
          </p>

          {/* View comments */}
          {comments.length > 0 && !showComments && (
            <button onClick={() => setShowComments(true)} className="text-sm text-gray-500 mt-1 hover:text-gray-700">
              View all {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </button>
          )}

          {/* Comments list */}
          {showComments && (
            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
              {comments.map(comment => {
                const commentUser = comment.user;
                const commentUserId = commentUser?._id || commentUser;
                const isCommentOwner = commentUserId === user?._id;
                return (
                  <div key={comment._id || Math.random()} className="flex items-start gap-2 group">
                    <img src={getAvatarUrl(commentUser?.profileImage, commentUser?.name)}
                      alt="" className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span className="font-semibold text-xs mr-1">{commentUser?.name || 'User'}</span>
                      <span className="text-xs text-gray-800">{comment.text}</span>
                      <p className="text-xs text-gray-400">{format(comment.createdAt)}</p>
                    </div>
                    {(isCommentOwner || user?.isAdmin) && (
                      <button onClick={() => handleDeleteComment(comment._id)}
                        className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <FiTrash2 size={12} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add comment */}
          <form onSubmit={handleComment} className="flex items-center gap-2 mt-3 border-t border-gray-100 pt-3">
            <img src={getAvatarUrl(user?.profileImage, user?.name)} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
            <input value={commentText} onChange={e => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 text-sm outline-none bg-transparent text-gray-700 placeholder-gray-400" />
            {commentText.trim() && (
              <button type="submit" disabled={submittingComment}
                className="text-blue-500 font-semibold text-sm hover:text-blue-700 disabled:opacity-50">
                {submittingComment ? '...' : 'Post'}
              </button>
            )}
          </form>
        </div>
      </div>

      {showEditModal && (
        <EditPostModal post={post} onClose={() => setShowEditModal(false)}
          onUpdated={(updated) => { onUpdate?.(updated); setShowEditModal(false); }} />
      )}
    </>
  );
}
