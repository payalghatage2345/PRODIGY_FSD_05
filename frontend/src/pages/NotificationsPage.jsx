import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { getAvatarUrl } from '../utils/helpers';
import { format } from 'timeago.js';
import { FiHeart, FiMessageCircle, FiUserPlus, FiBell, FiTrash2, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const typeIcon = {
  like: <FiHeart className="text-red-500" size={16} />,
  comment: <FiMessageCircle className="text-blue-500" size={16} />,
  follow: <FiUserPlus className="text-green-500" size={16} />,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data.notifications || []);
        // Mark as read after viewing
        await api.put('/notifications/read');
      } catch {
        toast.error('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch {
      toast.error('Failed to delete notification');
    }
  };

  const handleMarkAll = async () => {
    try {
      await api.put('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch {}
  };

  if (loading) return (
    <div className="max-w-xl mx-auto card p-8 text-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
    </div>
  );

  return (
    <div className="max-w-xl mx-auto">
      <div className="card">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <FiBell size={20} />
            <h1 className="text-lg font-semibold">Notifications</h1>
          </div>
          {notifications.some(n => !n.isRead) && (
            <button onClick={handleMarkAll} className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700">
              <FiCheckCircle size={14} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-3">🔔</div>
            <p className="text-gray-500">No notifications yet</p>
            <p className="text-sm text-gray-400">When someone likes or comments on your posts, you'll see it here</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map(notif => (
              <div key={notif._id}
                className={`flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors group ${!notif.isRead ? 'bg-blue-50' : ''}`}>
                <Link to={`/profile/${notif.sender?._id}`}>
                  <img src={getAvatarUrl(notif.sender?.profileImage, notif.sender?.name)}
                    alt={notif.sender?.name} className="w-10 h-10 rounded-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    {typeIcon[notif.type]}
                    <p className="text-sm text-gray-800">
                      <Link to={`/profile/${notif.sender?._id}`} className="font-semibold hover:underline">
                        {notif.sender?.name}
                      </Link>{' '}
                      {notif.type === 'like' && 'liked your post'}
                      {notif.type === 'comment' && 'commented on your post'}
                      {notif.type === 'follow' && 'started following you'}
                    </p>
                  </div>
                  <p className="text-xs text-gray-400">{format(notif.createdAt)}</p>
                </div>
                {notif.post && (
                  <Link to={`/post/${notif.post._id}`}>
                    {notif.post.imageUrl ? (
                      <img src={notif.post.imageUrl} alt="" className="w-10 h-10 object-cover rounded" />
                    ) : (
                      <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400">📝</div>
                    )}
                  </Link>
                )}
                <button onClick={() => handleDelete(notif._id)}
                  className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <FiTrash2 size={16} />
                </button>
                {!notif.isRead && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
