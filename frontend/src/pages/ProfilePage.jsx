import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { getAvatarUrl, getErrorMessage } from '../utils/helpers';
import PostCard from '../components/post/PostCard';
import toast from 'react-hot-toast';
import { FiSettings, FiGrid } from 'react-icons/fi';

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);

  const isOwnProfile = id === user?._id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/users/${id}`);
        setProfile(res.data.user);
        setPosts(res.data.posts || []);
        setFollowing(res.data.user.followers?.some(f => (f._id || f) === user?._id));
      } catch (err) {
        toast.error(getErrorMessage(err));
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleFollow = async () => {
    try {
      setFollowLoading(true);
      const res = await api.put(`/users/${id}/follow`);
      setFollowing(res.data.isFollowing);
      setProfile(prev => ({
        ...prev,
        followers: res.data.isFollowing
          ? [...(prev.followers || []), { _id: user._id, name: user.name, profileImage: user.profileImage }]
          : (prev.followers || []).filter(f => (f._id || f) !== user._id)
      }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setFollowLoading(false);
    }
  };

  const handlePostDeleted = (postId) => setPosts(prev => prev.filter(p => p._id !== postId));
  const handlePostUpdated = (updated) => setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));

  if (loading) return (
    <div className="max-w-2xl mx-auto">
      <div className="card p-8 mb-4 animate-pulse">
        <div className="flex items-center gap-8 mb-6">
          <div className="w-24 h-24 rounded-full bg-gray-200" />
          <div className="flex-1 space-y-3">
            <div className="h-5 bg-gray-200 rounded w-1/3" />
            <div className="flex gap-6">
              <div className="h-4 bg-gray-200 rounded w-16" />
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!profile) return null;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Profile Header */}
      <div className="card p-6 mb-4">
        <div className="flex items-start gap-6 mb-5">
          <img src={getAvatarUrl(profile.profileImage, profile.name)} alt={profile.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-gray-200" />
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-3 flex-wrap">
              <h2 className="text-xl font-semibold text-gray-900">{profile.name}</h2>
              {isOwnProfile ? (
                <Link to="/profile/edit" className="btn-secondary text-sm py-1 px-3 flex items-center gap-1">
                  <FiSettings size={14} /> Edit Profile
                </Link>
              ) : (
                <button onClick={handleFollow} disabled={followLoading}
                  className={`py-1 px-4 rounded-lg font-semibold text-sm transition-colors ${
                    following
                      ? 'btn-secondary'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}>
                  {followLoading ? '...' : following ? 'Unfollow' : 'Follow'}
                </button>
              )}
            </div>
            <div className="flex gap-6 text-sm">
              <span><strong>{posts.length}</strong> <span className="text-gray-500">posts</span></span>
              <button onClick={() => setShowFollowers(!showFollowers)} className="hover:underline">
                <strong>{profile.followers?.length || 0}</strong> <span className="text-gray-500">followers</span>
              </button>
              <button onClick={() => setShowFollowing(!showFollowing)} className="hover:underline">
                <strong>{profile.following?.length || 0}</strong> <span className="text-gray-500">following</span>
              </button>
            </div>
          </div>
        </div>

        {profile.bio && <p className="text-sm text-gray-700 whitespace-pre-wrap">{profile.bio}</p>}

        {/* Followers / Following lists */}
        {showFollowers && profile.followers?.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-xl">
            <h4 className="font-semibold text-sm mb-3">Followers</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {profile.followers.map(f => (
                <Link key={f._id} to={`/profile/${f._id}`} className="flex items-center gap-3 hover:bg-white p-2 rounded-lg transition-colors">
                  <img src={getAvatarUrl(f.profileImage, f.name)} alt={f.name} className="w-8 h-8 rounded-full object-cover" />
                  <span className="text-sm font-medium">{f.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {showFollowing && profile.following?.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-xl">
            <h4 className="font-semibold text-sm mb-3">Following</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {profile.following.map(f => (
                <Link key={f._id} to={`/profile/${f._id}`} className="flex items-center gap-3 hover:bg-white p-2 rounded-lg transition-colors">
                  <img src={getAvatarUrl(f.profileImage, f.name)} alt={f.name} className="w-8 h-8 rounded-full object-cover" />
                  <span className="text-sm font-medium">{f.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Posts */}
      <div className="flex items-center gap-2 mb-4 px-1">
        <FiGrid size={16} className="text-gray-500" />
        <span className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Posts</span>
      </div>

      {posts.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">📷</div>
          <p className="text-gray-500">No posts yet</p>
        </div>
      ) : (
        posts.map(post => (
          <PostCard key={post._id} post={post} onDelete={handlePostDeleted} onUpdate={handlePostUpdated} />
        ))
      )}
    </div>
  );
}
