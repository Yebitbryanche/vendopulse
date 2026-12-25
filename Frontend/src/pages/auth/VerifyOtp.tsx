/**
 * VerifyOtp.tsx — OTP verification page.
 *
 * What this page does:
 *   1. Reads the phone number passed from the Register page via route state.
 *   2. Lets the user enter the 5-digit OTP they received via SMS.
 *   3. Sends { phone, otp } to backend POST /api/auth/verify-otp.
 *   4. On success, the backend marks the account as verified and we go to /login.
 */

import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import api from '../../lib/api';

export const VerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // phone was passed from Register page via: navigate('/verify-otp', { state: { phone } })
  const phone = location.state?.phone || '';

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Refs let us programmatically move focus between the 5 digit boxes
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    // Only allow single digits
    if (!/^\d*$/.test(value)) return;
    const nextOtp = [...otp];
    nextOtp[index] = value.slice(-1);
    setOtp(nextOtp);

    // Auto-advance focus to the next box when a digit is entered
    if (value && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Move focus back when the user presses Backspace on an empty box
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Join the 5 individual digit strings into one code, e.g. ["4","8","2","9","1"] → "48291"
    const otpCode = otp.join('');

    try {
      // POST /api/auth/verify-otp — sends { phone, otp } to backend
      await api.post('/api/auth/verify-otp', { phone, otp: otpCode });

      // On success: account is now verified, send user to login
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        {/* Purple Envelope Graphic */}
        <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mb-4">
          <Mail className="w-8 h-8 text-purple-600" />
        </div>

        <p className="text-xs text-gray-500 max-w-[260px] mb-4 leading-relaxed">
          We sent a one-time password to{' '}
          <span className="font-medium text-gray-800">{phone || 'your phone'}</span>.
          Please enter the 5-digit number.
        </p>

        {/* Error message */}
        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4 w-full">
            {error}
          </p>
        )}

        <form onSubmit={handleVerify} className="w-full space-y-6">
          {/* 5 individual digit input boxes */}
          <div className="flex items-center justify-center gap-2.5">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-11 h-11 text-center text-base font-semibold text-gray-900 rounded-lg border border-gray-300 focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || otp.join('').length < 5}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
};
