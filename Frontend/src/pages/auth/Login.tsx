/**
 * Login.tsx — User login page.
 *
 * What this page does:
 *   1. Collects phone and password from the user.
 *   2. Sends them to backend POST /api/auth/login.
 *   3. Backend returns { token, user } on success.
 *   4. We save the token to localStorage so future API calls can include it.
 *   5. We redirect the user to the dashboard (or home page).
 *
 * Why localStorage?
 *   It's the simplest approach for a SPA. The token persists across page
 *   refreshes. For higher security in future, consider httpOnly cookies.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import api from '../../lib/api';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // POST /api/auth/login — sends { phone, password } to backend
      const response = await api.post('/api/auth/login', { phone, password });

      // Backend returns: { token: "eyJ...", user: { id, fullName, phone, ... } }
      const { token, user } = response.data;

      // Save the JWT token to localStorage — this is how we stay "logged in"
      // Future authenticated requests will read this token from localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect to the main app — update this path when the dashboard exists
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleLogin} className="space-y-3.5">

        {/* Error message — only shown when login fails */}
        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="relative">
          <input
            type="tel"
            required
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600"
          />
          <Phone className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          <button
            type="button"
            className="rounded-md bg-purple-600 px-3 py-1 text-xs font-medium text-white hover:bg-purple-700 transition"
          >
            Forgot password?
          </button>
          <Link to="/register" className="text-xs font-medium text-purple-600 hover:underline">
            Create account
          </Link>
        </div>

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
            to="/register"
            className="block w-full text-center rounded-lg border border-gray-200 py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Don&apos;t have an account?
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};
