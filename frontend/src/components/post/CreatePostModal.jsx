import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { FiX, FiImage } from 'react-icons/fi';

export default function CreatePostModal({ onClose, onCreated }) {
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim()) { toast.error('Caption is required'); return; }
    try {
      setLoading(true);
      const res = await api.post('/posts', { caption, imageUrl });
      toast.success('Post created!');
      onCreated?.(res.data.post);
      onClose();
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
          <h2 className="font-semibold text-gray-900">Create Post</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700"><FiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {imageUrl && !previewError && (
            <div className="relative rounded-xl overflow-hidden bg-gray-100">
              <img src={imageUrl} alt="Preview" className="w-full max-h-64 object-cover"
                onError={() => setPreviewError(true)} onLoad={() => setPreviewError(false)} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
            <div className="flex gap-2">
              <FiImage className="mt-2.5 text-gray-400 shrink-0" />
              <input value={imageUrl} onChange={e => { setImageUrl(e.target.value); setPreviewError(false); }}
                placeholder="https://example.com/image.jpg"
                className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Caption *</label>
            <textarea value={caption} onChange={e => setCaption(e.target.value)}
              placeholder="Write a caption..." rows={4} maxLength={2200}
              className="input-field resize-none" />
            <p className="text-xs text-gray-400 text-right mt-1">{caption.length}/2200</p>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <span className="spinner" /> : 'Share'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
