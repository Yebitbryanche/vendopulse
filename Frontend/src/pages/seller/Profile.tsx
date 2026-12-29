import React, { useState } from 'react';
import { Store, Check, Share2 } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

export const Profile: React.FC = () => {
  const [storeName, setStoreName] = useState('Molyko Fashion Hub');
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'standard'>('free');
  const [saved, setSaved] = useState(false);

  return (
    <MainLayout>
      <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900">{storeName}</h1>
              <p className="text-xs text-gray-500">vendopulse.cm/store/molyko-hub</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText('https://vendopulse.cm')}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Link</span>
          </button>
        </div>

        <label className="block text-xs font-semibold text-gray-700 mb-1">Storefront Name</label>
        <input
          type="text"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm mb-4 focus:border-purple-600 focus:outline-none"
        />

        <p className="text-xs font-semibold text-gray-700 mb-2">Select a Merchant Plan</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <button
            type="button"
            onClick={() => setSelectedPlan('free')}
            className={`p-4 rounded-xl border text-left cursor-pointer ${
              selectedPlan === 'free' ? 'border-purple-600 bg-purple-50/50' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-sm text-gray-900">
              <span>Free Plan</span>
              <span>0 XAF/mo</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Up to 15 products &amp; shareable store link</p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlan('standard')}
            className={`p-4 rounded-xl border text-left cursor-pointer ${
              selectedPlan === 'standard' ? 'border-purple-600 bg-purple-50/50' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-sm text-gray-900">
              <span>Standard Plan</span>
              <span>5,000 XAF/mo</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Unlimited AI descriptions &amp; RAG auto-reply</p>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
          className="w-full rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {saved && <Check className="w-4 h-4" />}
          <span>{saved ? 'Storefront Saved!' : 'Save Storefront Settings'}</span>
        </button>
      </div>
    </MainLayout>
  );
};