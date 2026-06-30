import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { getAvatarUrl, getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiSearch, FiUserPlus, FiUserCheck } from 'react-icons/fi';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followed, setFollowed] = useState({});

  const search = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); return; }
    try {
      setLoading(true);
      const res = await api.get(`/users/search?q=${encodeURIComponent(q)}`);
      setResults(res.data.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = e => {
    const val = e.target.value;
    setQuery(val);
    const timer = setTimeout(() => search(val), 400);
    return () => clearTimeout(timer);
  };

  const handleFollow = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/follow`);
      setFollowed(prev => ({ ...prev, [userId]: res.data.isFollowing }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="card p-4 mb-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input value={query} onChange={handleChange} placeholder="Search people by name or email..."
            className="input-field pl-10" autoFocus />
        </div>
      </div>

      {loading && (
        <div className="card p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-gray-600 font-medium">No users found</p>
          <p className="text-gray-400 text-sm">Try a different name or email</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="card divide-y divide-gray-100">
          {results.map(u => (
            <div key={u._id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
              <Link to={`/profile/${u._id}`}>
                <img src={getAvatarUrl(u.profileImage, u.name)} alt={u.name}
                  className="w-12 h-12 rounded-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${u._id}`} className="font-semibold text-gray-900 hover:underline block">
                  {u.name}
                </Link>
                <p className="text-sm text-gray-500 truncate">{u.bio || u.email}</p>
                <p className="text-xs text-gray-400">{u.followers?.length || 0} followers</p>
              </div>
              <button onClick={() => handleFollow(u._id)}
                className={`flex items-center gap-1 text-sm font-semibold py-1.5 px-4 rounded-lg transition-colors ${
                  followed[u._id]
                    ? 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}>
                {followed[u._id] ? <><FiUserCheck size={14} /> Following</> : <><FiUserPlus size={14} /> Follow</>}
              </button>
            </div>
          ))}
        </div>
      )}

      {!query && (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-3">👥</div>
          <p className="text-gray-600 font-medium">Find People</p>
          <p className="text-gray-400 text-sm">Search for users by name or email</p>
        </div>
      )}
    </div>
  );
}
