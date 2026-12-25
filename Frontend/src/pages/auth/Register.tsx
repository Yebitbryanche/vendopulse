/**
 * Register.tsx — New user registration page.
 *
 * What this page does:
 *   1. Collects fullName, phone, and password from the user.
 *   2. Sends them to the backend POST /api/auth/register.
 *   3. If successful, the backend saves the user and sends an OTP SMS.
 *   4. We navigate to /verify-otp, passing the phone number along so
 *      the OTP page knows which number to display.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Phone, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import api from '../../lib/api';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // POST /api/auth/register — sends { fullName, phone, password } to backend
      await api.post('/api/auth/register', formData);

      // On success: navigate to OTP page, passing the phone number as route state
      // The VerifyOtp page reads location.state.phone to show "OTP sent to +237..."
      navigate('/verify-otp', { state: { phone: formData.phone } });
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map((e: any) => e.msg).join(' '));
      } else {
        setError(detail || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-3.5">

        {/* Error message — only shown when something goes wrong */}
        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* Full Name Field */}
        <div className="relative">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600"
          />
          <User className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Phone Field */}
        <div className="relative">
          <input
            type="tel"
            required
            placeholder="Phone (e.g. +237 6XX XXX XXX)"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600"
          />
          <Phone className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Password Field */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-gray-400 hover:text-gray-600 absolute right-3.5 top-1/2 -translate-y-1/2"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-gray-500">Already have an account?</span>
          <Link
            to="/login"
            className="rounded-md bg-purple-600 px-3 py-1 text-xs font-medium text-white hover:bg-purple-700 transition"
          >
            Sign In
          </Link>
        </div>

        {/* Social Auth Buttons */}
        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <span className="font-bold text-red-500">G</span> Google
          </button>
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <span className="font-bold text-blue-600">f</span> Facebook
          </button>
        </div>

        <div className="pt-3 space-y-2.5">
          <Link
            to="/login"
            className="block w-full text-center rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Have an account?
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Sending OTP...' : 'Register'}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};
