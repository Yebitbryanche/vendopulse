import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  CheckCircle2,
  Copy,
  Check,
  Tag,
  MapPin,
  Package,
} from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

export const AiStudio: React.FC = () => {
  const navigate = useNavigate();
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [category, setCategory] = useState('Fashion');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<{
    title: string;
    description: string;
    promoCaption: string;
  } | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setTimeout(() => {
      const name = productName.trim() || 'Premium Local Product';
      const extra = notes.trim()
        ? `${notes.trim()}.`
        : 'High quality, durable, and ready for immediate pickup or delivery.';

      setGeneratedPost({
        title: name,
        description: `Upgrade your daily style with ${name}. ${extra} Available now in our ${category} collection with verified stock (${stock} units left) and instant Mobile Money checkout.`,
        promoCaption: `🔥 NEW IN STOCK: ${name} for only ${price || '10,000'} XAF! Limited stock (${stock} left). Order on my VendoPulse storefront with MTN MoMo or Orange Money! 🛍️✨ #VendoPulse #BueaBusiness`,
      });
      setIsGenerating(false);
    }, 600);
  };

  const handleCopyCaption = () => {
    if (!generatedPost) return;
    navigator.clipboard.writeText(generatedPost.promoCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <MainLayout>
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini Flash Multimodal AI</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">AI Content &amp; Marketing Studio</h1>
        <p className="text-xs text-gray-500 mt-1">
          Upload a product photo and brief notes—AI generates your listing and WhatsApp promo caption.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 mb-6 shadow-xs">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Product Photo</label>
          <label className="flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/40 hover:bg-purple-50 transition cursor-pointer overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-center px-4">
                <Upload className="w-6 h-6 text-purple-600 mb-1" />
                <span className="text-xs font-medium text-gray-700">Click to upload product image</span>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Product Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Leather Crossbody Bag"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm bg-white focus:border-purple-600 focus:outline-none"
            >
              <option>Fashion</option>
              <option>Electronics</option>
              <option>Beauty</option>
              <option>Food &amp; Drinks</option>
              <option>Home</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Price (XAF)</label>
            <div className="relative">
              <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                placeholder="15000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Available Stock</label>
            <div className="relative">
              <Package className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Brief Notes for AI</label>
          <textarea
            rows={2}
            placeholder="e.g. Waterproof, available in black & brown, delivery in Molyko..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-purple-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isGenerating ? 'Generating with AI...' : 'Generate Product Listing'}</span>
        </button>
      </form>

      {generatedPost && (
        <div className="bg-white rounded-2xl border-2 border-purple-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700">
              <CheckCircle2 className="w-4 h-4" /> AI Listing Ready
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Buea Storefront
            </span>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{generatedPost.title}</h3>
              <span className="text-sm font-bold text-purple-600">
                {Number(price || 10000).toLocaleString()} XAF
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{generatedPost.description}</p>
          </div>
          <div className="rounded-xl bg-gray-50 border border-gray-200 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold uppercase text-gray-500">WhatsApp Promo Caption</span>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">{generatedPost.promoCaption}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/feed')}
            className="w-full rounded-xl bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-800 transition cursor-pointer"
          >
            Publish to Storefront &amp; Feed
          </button>
        </div>
      )}
    </MainLayout>
  );
};