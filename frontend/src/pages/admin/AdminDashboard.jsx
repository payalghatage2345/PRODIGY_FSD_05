import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { getAvatarUrl } from '../../utils/helpers';
import { format } from 'timeago.js';
import { FiUsers, FiFileText, FiMessageCircle, FiBell, FiArrowUp } from 'react-icons/fi';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white`}>
        {icon}
      </div>
      <div className="flex items-center gap-1 text-xs text-green-500 font-medium">
        <FiArrowUp size={12} /> Live
      </div>
    </div>
    <p className="text-3xl font-bold text-gray-900">{value?.toLocaleString()}</p>
    <p className="text-sm text-gray-500 mt-1">{label}</p>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {[1,2,3,4].map(i => (
        <div key={i} className="bg-white rounded-2xl p-6 h-32">
          <div className="h-12 w-12 bg-gray-200 rounded-xl mb-4" />
          <div className="h-6 bg-gray-200 rounded w-1/2" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Platform overview and statistics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FiUsers size={22} />} label="Total Users" value={stats?.stats.totalUsers} color="bg-blue-500" />
        <StatCard icon={<FiFileText size={22} />} label="Total Posts" value={stats?.stats.totalPosts} color="bg-green-500" />
        <StatCard icon={<FiMessageCircle size={22} />} label="Total Comments" value={stats?.stats.totalComments} color="bg-purple-500" />
        <StatCard icon={<FiBell size={22} />} label="Notifications" value={stats?.stats.totalNotifications} color="bg-orange-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Users</h2>
            <Link to="/admin/users" className="text-sm text-blue-500 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats?.recentUsers?.map(u => (
              <div key={u._id} className="flex items-center gap-3 p-4">
                <img src={getAvatarUrl(u.profileImage, u.name)} alt={u.name} className="w-9 h-9 rounded-full object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                <p className="text-xs text-gray-400">{format(u.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Posts</h2>
            <Link to="/admin/posts" className="text-sm text-blue-500 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats?.recentPosts?.map(post => (
              <div key={post._id} className="flex items-center gap-3 p-4">
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt="" className="w-9 h-9 rounded object-cover" />
                ) : (
                  <div className="w-9 h-9 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-sm">📝</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 truncate">{post.caption}</p>
                  <p className="text-xs text-gray-400">{post.author?.name}</p>
                </div>
                <p className="text-xs text-gray-400">{format(post.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
