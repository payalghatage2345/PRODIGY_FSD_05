import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { getAvatarUrl, getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';
import { FiCamera, FiArrowLeft } from 'react-icons/fi';

export default function EditProfilePage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || '',
  });
  const [loading, setLoading] = useState(false);
  const [previewImg, setPreviewImg] = useState(user?.profileImage || '');

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (name === 'profileImage') setPreviewImg(value);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    try {
      setLoading(true);
      const res = await api.put('/users/profile', form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
      navigate(`/profile/${user._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">
            <FiArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Edit Profile</h1>
        </div>

        {/* Avatar preview */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <img src={getAvatarUrl(previewImg, form.name)} alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
              onError={e => { e.target.src = getAvatarUrl('', form.name); }} />
            <div className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-1.5 shadow-md">
              <FiCamera size={14} />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Name *</label>
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="Your full name" required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Profile Image URL</label>
            <input name="profileImage" value={form.profileImage} onChange={handleChange}
              placeholder="https://example.com/your-photo.jpg" className="input-field" />
            {previewImg && (
              <button type="button" onClick={() => { setForm(p => ({...p, profileImage: ''})); setPreviewImg(''); }}
                className="text-xs text-red-500 mt-1 hover:underline">Remove image</button>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange}
              placeholder="Write a short bio..." rows={3} maxLength={200}
              className="input-field resize-none" />
            <p className="text-xs text-gray-400 text-right">{form.bio.length}/200</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <span className="spinner" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
