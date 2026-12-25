import React from 'react';
import { Sparkles, ShoppingBag, ShieldCheck } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-white flex flex-col lg:flex-row">
      {/* Left Desktop Product Showcase (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-500 via-pink-600 to-purple-700 relative overflow-hidden items-center justify-center p-12">
        {/* Decorative Background Circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-28 -left-28 w-[28rem] h-[28rem] rounded-full bg-white/10" />

        {/* Glassmorphism Brand Showcase Card */}
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-white/15 backdrop-blur-md border border-white/25 p-10 text-white shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-white text-purple-700 flex items-center justify-center mb-6 shadow-lg">
            <ShoppingBag className="w-7 h-7" />
          </div>

          <h2 className="text-3xl font-bold tracking-tight mb-3">
            Welcome to Vendopulse
          </h2>
          <p className="text-white/90 text-sm leading-relaxed mb-8">
            Discover trending products, create AI-powered store posts in seconds, and buy or sell seamlessly with Mobile Money and cards.
          </p>

          <div className="space-y-3 text-xs font-medium text-white/95">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>AI-Assisted Product Descriptions &amp; Storefronts</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Fast Checkout with MTN MoMo, Orange Money &amp; Card</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container (Full Width on Mobile, Half Width on Desktop) */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-sm">
          {/* Vendopulse Brand Logo */}
          <div className="flex items-center justify-center mb-8">
            <span className="text-2xl font-bold tracking-tight text-gray-900">
              Vendopulse
            </span>
            <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold">
              ✦
            </span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};