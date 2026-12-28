import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Store,
  Calendar,
  Sparkles,
  MessageCircle,
  ShoppingCart,
  User,
  Settings,
  Search,
  Bell,
  LogOut,
} from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { label: 'Home', path: '/feed', icon: Home },
  { label: 'Marketplace', path: '/marketplace', icon: Store },
  { label: 'Events', path: '/events', icon: Calendar },
  { label: 'Create with AI', path: '/ai-create', icon: Sparkles },
  { label: 'Messages', path: '/messages', icon: MessageCircle },
  { label: 'Cart', path: '/cart', icon: ShoppingCart },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col lg:flex-row">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Vendopulse
          </span>
          <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold">
            ✦
          </span>
        </div>
        <div className="flex items-center gap-3 text-gray-600">
          <button type="button" className="p-1.5 hover:bg-gray-100 rounded-full">
            <Search className="w-5 h-5" />
          </button>
          <button type="button" className="p-1.5 hover:bg-gray-100 rounded-full relative">
            <Bell className="w-5 h-5" />
            <span className="w-2 h-2 rounded-full bg-purple-600 absolute top-1.5 right-1.5" />
          </button>
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-gray-200 px-5 py-6 justify-between">
        <div>
          <div className="flex items-center px-2 mb-8">
            <span className="text-2xl font-bold tracking-tight text-gray-900">
              Vendopulse
            </span>
            <span className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold">
              ✦
            </span>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <Link
          to="/login"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
        >
          <LogOut className="w-5 h-5" />
          <span>Log out</span>
        </Link>
      </aside>

      {/* Center Content Area */}
      <main className="flex-1 lg:pl-64 lg:pr-80 pb-20 lg:pb-8">
        <div className="max-w-2xl mx-auto px-4 py-6">{children}</div>
      </main>

      {/* Desktop Right Sidebar */}
      <aside className="hidden lg:block lg:w-80 lg:fixed lg:right-0 lg:inset-y-0 bg-white border-l border-gray-200 p-6 overflow-y-auto">
        <div className="relative mb-6">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search products or stores..."
            className="w-full rounded-xl bg-gray-100 pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:border-purple-600 focus:outline-none focus:ring-1 focus:ring-purple-600 border border-transparent"
          />
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            Trending Stores
          </h3>
          <div className="space-y-3">
            {[
              { name: 'Buea Tech Hub', category: 'Electronics', tag: 'Verified' },
              { name: 'GlamByNadia', category: 'Beauty & Skin', tag: 'Top Seller' },
              { name: 'Kamer Kicks', category: 'Fashion', tag: 'New' },
            ].map((store) => (
              <div key={store.name} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{store.name}</p>
                  <p className="text-xs text-gray-500">{store.category}</p>
                </div>
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-medium text-purple-700">
                  {store.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 p-5 text-white">
          <h4 className="font-semibold text-sm mb-1">Sell on Vendopulse</h4>
          <p className="text-xs text-white/85 mb-4 leading-relaxed">
            Launch your storefront in minutes and write product posts automatically with AI.
          </p>
          <Link
            to="/ai-create"
            className="inline-block w-full text-center rounded-lg bg-white text-purple-700 font-semibold text-xs py-2 hover:bg-purple-50 transition"
          >
            Create a Post with AI
          </Link>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 px-2 py-2 flex items-center justify-around">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium ${
                isActive ? 'text-purple-600' : 'text-gray-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label === 'Create with AI' ? 'AI Post' : item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};