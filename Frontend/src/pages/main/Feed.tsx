import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, ShoppingBag, Sparkles, Share2 } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

const categories = ['All', 'Fashion', 'Electronics', 'Beauty', 'Food & Drinks', 'Home'];

const samplePosts = [
  {
    id: 1,
    seller: 'GlamByNadia',
    location: 'Buea, Molyko',
    time: '15m ago',
    title: 'Organic Shea & Vitamin C Glow Serum',
    description:
      'Hydrating daily facial serum crafted for radiant skin. Available for same-day delivery around Molyko and Great Soppo.',
    price: '8,500 XAF',
    likes: 42,
    comments: 9,
    badge: 'AI Enhanced',
  },
  {
    id: 2,
    seller: 'Buea Tech Hub',
    location: 'Douala & Buea',
    time: '1h ago',
    title: 'Wireless Noise-Cancelling Headphones Pro',
    description:
      '30-hour battery life, deep bass, and fast USB-C charging. Pay securely via MTN MoMo or Orange Money.',
    price: '25,000 XAF',
    likes: 87,
    comments: 14,
    badge: 'In Stock',
  },
];

export const Feed: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [likedIds, setLikedIds] = useState<number[]>([]);

  const toggleLike = (id: number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <MainLayout>
      {/* Quick AI Post Composer Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-5 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
            VP
          </div>
          <p className="text-sm text-gray-500">
            Got something to sell today? Let AI write your listing...
          </p>
        </div>
        <Link
          to="/ai-create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-700 transition shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Post</span>
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Feed Cards */}
      <div className="space-y-5">
        {samplePosts.map((post) => {
          const isLiked = likedIds.includes(post.id);
          return (
            <article
              key={post.id}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs"
            >
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-400 to-purple-600 text-white flex items-center justify-center font-bold text-sm">
                    {post.seller[0]}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {post.seller}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {post.location} • {post.time}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-medium text-purple-700">
                  {post.badge}
                </span>
              </div>

              <div className="h-56 bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 flex flex-col items-center justify-center px-6 text-center">
                <ShoppingBag className="w-10 h-10 text-purple-600 mb-2" />
                <p className="text-sm font-semibold text-gray-800">{post.title}</p>
                <p className="text-xs text-gray-500 mt-1">Product Image Preview</p>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="font-bold text-base text-gray-900">{post.title}</h4>
                  <span className="text-sm font-bold text-purple-600 shrink-0">
                    {post.price}
                  </span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-4">
                  {post.description}
                </p>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => toggleLike(post.id)}
                      className={`flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                        isLiked ? 'text-pink-600' : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-600' : ''}`} />
                      <span>{post.likes + (isLiked ? 1 : 0)}</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comments}</span>
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  <Link
                    to="/cart"
                    className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 transition"
                  >
                    Buy Now
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </MainLayout>
  );
};