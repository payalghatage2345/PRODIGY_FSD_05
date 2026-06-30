import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try {
      setLoading(true);
      await register(form.name, form.email, form.password);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="card p-8 mb-4">
          <div className="text-center mb-6">
            <div className="instagram-gradient w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-white text-3xl font-bold">P</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Georgia, serif' }}>
              Prodigy Social
            </h1>
            <p className="text-gray-500 text-sm mt-1">Sign up to see photos and videos</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="Full Name" required className="input-field" />
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="Email address" required className="input-field" />
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="Password" required minLength={6} className="input-field" />
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange}
              placeholder="Confirm Password" required className="input-field" />
            <p className="text-xs text-gray-500 text-center">
              By signing up, you agree to our Terms and Privacy Policy.
            </p>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? <span className="spinner" /> : 'Sign Up'}
            </button>
          </form>
        </div>

        <div className="card p-5 text-center">
          <p className="text-sm text-gray-600">
            Have an account?{' '}
            <Link to="/login" className="text-blue-500 font-semibold hover:text-blue-600">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
