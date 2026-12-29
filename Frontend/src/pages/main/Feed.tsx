import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Share2 } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';
import { PostCard } from '../../components/UI/PostCard';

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


      {/* Product Feed Cards */}
      <div className="space-y-5">
        {samplePosts.map((post) => {
          return (
            <PostCard 
            key={post.id}
            storeName={post.seller}
            avatarUrl='https://pub-2f3570f8b7c14ffea70def1701b113ec.r2.dev/Images/ff973983-67c6-4747-ad65-d38e8194c337.jpg'
            imageUrl='https://pub-2f3570f8b7c14ffea70def1701b113ec.r2.dev/Images/ff973983-67c6-4747-ad65-d38e8194c337.jpg'
            caption={post.description}
            comments={[
                { id: 1, author: "Sarah", text: "Love the colors! How much is the set?", avatarUrl:"https://pub-2f3570f8b7c14ffea70def1701b113ec.r2.dev/Images/4d9122ef-90fc-4f1d-99b9-f9cc15a4630b.jpg" },
                { id: 2, author: "David", text: "Do you deliver to Douala?" },
              ]}
            />

          );
        })}
      </div>
    </MainLayout>
  );
};