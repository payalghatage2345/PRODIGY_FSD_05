import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { getAvatarUrl } from '../../utils/helpers';
import { format } from 'timeago.js';
import { FiTrash2, FiRefreshCw, FiFileText, FiHeart, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const fetchPosts = async (p = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/posts?page=${p}&limit=15`);
      setPosts(res.data.posts || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(page); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/posts/${id}`);
      setPosts(prev => prev.filter(p => p._id !== id));
      setTotal(prev => prev - 1);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Posts</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total posts</p>
        </div>
        <button onClick={() => fetchPosts(page)} className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center">
            <FiFileText size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No posts found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {posts.map(post => (
              <div key={post._id} className="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors">
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt="" className="w-16 h-16 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl shrink-0">📝</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 line-clamp-2 mb-1">{post.caption}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <img src={getAvatarUrl(post.author?.profileImage, post.author?.name)} alt="" className="w-4 h-4 rounded-full" />
                      <span>{post.author?.name}</span>
                    </div>
                    <span className="flex items-center gap-1"><FiHeart size={12} /> {post.likes?.length || 0}</span>
                    <span className="flex items-center gap-1"><FiMessageCircle size={12} /> {post.comments?.length || 0}</span>
                    <span>{format(post.createdAt)}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(post._id)}
                  className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs font-medium shrink-0">
                  <FiTrash2 size={14} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Previous</button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
