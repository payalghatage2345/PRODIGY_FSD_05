import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import PostCard from '../components/post/PostCard';
import { FiRefreshCw, FiPlusSquare } from 'react-icons/fi';
import CreatePostModal from '../components/post/CreatePostModal';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchFeed = useCallback(async (pageNum = 1, append = false) => {
    try {
      setLoading(true);
      const res = await api.get(`/posts/feed?page=${pageNum}&limit=10`);
      const newPosts = res.data.posts || [];
      setPosts(prev => append ? [...prev, ...newPosts] : newPosts);
      setHasMore(pageNum < res.data.pages);
    } catch {
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFeed(1); }, [fetchFeed]);

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
    setShowCreate(false);
    toast.success('Post shared!');
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  const handlePostUpdated = (updated) => {
    setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchFeed(next, true);
  };

  if (loading && posts.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="card p-4 animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gray-200" />
              <div className="space-y-2 flex-1">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-2 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
            <div className="h-64 bg-gray-200 rounded-lg mb-3" />
            <div className="h-3 bg-gray-200 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      {/* Create post button */}
      <div className="card p-4 mb-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setShowCreate(true)}>
        <div className="flex-1">
          <p className="text-gray-400 text-sm">What's on your mind?</p>
        </div>
        <FiPlusSquare size={22} className="text-blue-500" />
      </div>

      {posts.length === 0 && !loading ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📸</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Your feed is empty</h3>
          <p className="text-gray-500 mb-4">Follow people or create your first post!</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            Create Post
          </button>
        </div>
      ) : (
        <>
          {posts.map(post => (
            <PostCard key={post._id} post={post} onDelete={handlePostDeleted} onUpdate={handlePostUpdated} />
          ))}
          {hasMore && (
            <div className="text-center py-4">
              <button onClick={loadMore} disabled={loading}
                className="btn-secondary flex items-center gap-2 mx-auto">
                <FiRefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}

      {showCreate && (
        <CreatePostModal onClose={() => setShowCreate(false)} onCreated={handlePostCreated} />
      )}
    </div>
  );
}
