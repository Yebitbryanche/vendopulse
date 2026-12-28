import React, { useState } from 'react';
import { Bell, Lock, Bot, Smartphone, Check } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

export const Settings: React.FC = () => {
  const [fullName, setFullName] = useState('Likenya Esther');
  const [phone, setPhone] = useState('+237 670 000 000');
  const [aiAutoReply, setAiAutoReply] = useState(true);
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <MainLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Account &amp; Store Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage your personal info, notifications, and AI assistant rules
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Account Information */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3.5 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-purple-600" />
            <span>Personal Details</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Phone Number (MTN / Orange)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>
        </div>

        {/* AI & Notification Preferences */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-purple-600" />
            <span>Preferences &amp; AI Automation</span>
          </h2>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <Bot className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-gray-900">
                  RAG AI Customer Auto-Reply
                </p>
                <p className="text-[11px] text-gray-500">
                  Let the AI assistant answer buyer questions about price and stock automatically
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={aiAutoReply}
              onChange={(e) => setAiAutoReply(e.target.checked)}
              className="h-4 w-4 accent-purple-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-900">
                SMS &amp; Push Order Alerts
              </p>
              <p className="text-[11px] text-gray-500">
                Receive instant alerts when a customer pays or delivery status changes
              </p>
            </div>
            <input
              type="checkbox"
              checked={orderAlerts}
              onChange={(e) => setOrderAlerts(e.target.checked)}
              className="h-4 w-4 accent-purple-600 rounded"
            />
          </label>
        </div>

        {/* Security */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-600" />
            <span>Security</span>
          </h2>
          <input
            type="password"
            placeholder="New Password (leave blank to keep current)"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {saved && <Check className="w-4 h-4" />}
          <span>{saved ? 'Settings Saved!' : 'Save Changes'}</span>
        </button>
      </form>
    </MainLayout>
  );
};