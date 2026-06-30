import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAvatarUrl } from '../../utils/helpers';
import api from '../../utils/api';
import {
  FiHome, FiSearch, FiBell, FiLogOut, FiUser, FiSettings, FiMenu, FiX, FiPlus
} from 'react-icons/fi';
import CreatePostModal from '../post/CreatePostModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications');
        setUnread(res.data.unreadCount || 0);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navLinks = [
    { to: '/', icon: <FiHome size={22} />, label: 'Home' },
    { to: '/search', icon: <FiSearch size={22} />, label: 'Search' },
    { to: '/notifications', icon: (
      <span className="relative inline-block">
        <FiBell size={22} />
        {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{unread > 9 ? '9+' : unread}</span>}
      </span>
    ), label: 'Notifications' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-16">
        <div className="max-w-6xl mx-auto px-4 h-full flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="instagram-gradient w-8 h-8 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-bold text-xl hidden sm:block" style={{ fontFamily: 'Georgia, serif', letterSpacing: '-0.5px' }}>
              Prodigy Social
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-1 transition-colors ${location.pathname === link.to ? 'text-blue-500' : 'text-gray-600 hover:text-gray-900'}`}>
                {link.icon}
              </Link>
            ))}
            <button onClick={() => setShowCreatePost(true)}
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors">
              <FiPlus size={22} />
            </button>
          </div>

          {/* Profile dropdown */}
          <div className="flex items-center gap-3">
            <div className="relative" ref={menuRef}>
              <button onClick={() => setShowMenu(!showMenu)} className="flex items-center gap-2">
                <img src={getAvatarUrl(user?.profileImage, user?.name)} alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover border-2 border-gray-200 hover:border-blue-400 transition-colors" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-10 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-semibold text-sm text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                  <Link to={`/profile/${user?._id}`} onClick={() => setShowMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <FiUser size={16} /> Profile
                  </Link>
                  <Link to="/profile/edit" onClick={() => setShowMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <FiSettings size={16} /> Edit Profile
                  </Link>
                  {user?.isAdmin && (
                    <Link to="/admin" onClick={() => setShowMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-purple-600 hover:bg-purple-50">
                      🛡️ Admin Panel
                    </Link>
                  )}
                  <hr className="my-1" />
                  <button onClick={() => { logout(); navigate('/login'); setShowMenu(false); }}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 w-full">
                    <FiLogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="md:hidden text-gray-600">
              {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {showMobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-200 px-4 py-3 flex justify-around">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setShowMobileMenu(false)}
                className={`flex flex-col items-center gap-1 text-xs transition-colors ${location.pathname === link.to ? 'text-blue-500' : 'text-gray-600'}`}>
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
            <button onClick={() => { setShowCreatePost(true); setShowMobileMenu(false); }}
              className="flex flex-col items-center gap-1 text-xs text-gray-600">
              <FiPlus size={22} />
              <span>Create</span>
            </button>
          </div>
        )}
      </nav>

      {showCreatePost && (
        <CreatePostModal onClose={() => setShowCreatePost(false)} onCreated={() => setShowCreatePost(false)} />
      )}
    </>
  );
}
