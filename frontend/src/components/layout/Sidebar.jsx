import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { getAvatarUrl } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [following, setFollowing] = useState({});

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await api.get('/users/suggestions');
        setSuggestions(res.data.users || []);
      } catch {}
    };
    fetchSuggestions();
  }, []);

  const handleFollow = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/follow`);
      setFollowing(prev => ({ ...prev, [userId]: res.data.isFollowing }));
      if (res.data.isFollowing) {
        setSuggestions(prev => prev.filter(u => u._id !== userId));
      }
    } catch {
      toast.error('Failed to follow user');
    }
  };

  return (
    <div className="space-y-4">
      {/* Current user */}
      <div className="flex items-center gap-3 px-2 py-2">
        <img src={getAvatarUrl(user?.profileImage, user?.name)} alt={user?.name}
          className="w-10 h-10 rounded-full object-cover cursor-pointer"
          onClick={() => navigate(`/profile/${user?._id}`)} />
        <div className="flex-1 min-w-0">
          <Link to={`/profile/${user?._id}`} className="font-semibold text-sm text-gray-900 hover:underline block truncate">
            {user?.name}
          </Link>
          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
        </div>
      </div>

      {suggestions.length > 0 && (
        <div>
          <div className="flex justify-between items-center px-2 mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Suggestions</span>
          </div>
          <div className="space-y-3">
            {suggestions.map(sugUser => (
              <div key={sugUser._id} className="flex items-center gap-3 px-2">
                <img src={getAvatarUrl(sugUser.profileImage, sugUser.name)} alt={sugUser.name}
                  className="w-9 h-9 rounded-full object-cover cursor-pointer"
                  onClick={() => navigate(`/profile/${sugUser._id}`)} />
                <div className="flex-1 min-w-0">
                  <Link to={`/profile/${sugUser._id}`} className="font-semibold text-xs text-gray-900 hover:underline block truncate">
                    {sugUser.name}
                  </Link>
                  <p className="text-xs text-gray-400">{sugUser.followers?.length || 0} followers</p>
                </div>
                <button onClick={() => handleFollow(sugUser._id)}
                  className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition-colors">
                  {following[sugUser._id] ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="px-2 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          © 2024 Prodigy InfoTech · Task-05
        </p>
      </div>
    </div>
  );
}
