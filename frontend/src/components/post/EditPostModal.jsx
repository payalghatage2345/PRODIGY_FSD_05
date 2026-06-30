import React, { useState } from 'react';
import api from '../../utils/api';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { FiX } from 'react-icons/fi';

export default function EditPostModal({ post, onClose, onUpdated }) {
  const [caption, setCaption] = useState(post.caption || '');
  const [imageUrl, setImageUrl] = useState(post.imageUrl || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim()) { toast.error('Caption is required'); return; }
    try {
      setLoading(true);
      const res = await api.put(`/posts/${post._id}`, { caption, imageUrl });
      toast.success('Post updated!');
      onUpdated?.(res.data.post);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold text-gray-900">Edit Post</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><FiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {imageUrl && (
            <div className="rounded-xl overflow-hidden bg-gray-100">
              <img src={imageUrl} alt="Preview" className="w-full max-h-64 object-cover"
                onError={e => e.target.style.display = 'none'} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input value={imageUrl} onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Caption *</label>
            <textarea value={caption} onChange={e => setCaption(e.target.value)}
              rows={4} maxLength={2200} className="input-field resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <span className="spinner" /> : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
