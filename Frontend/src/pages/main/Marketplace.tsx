import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag, Star } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

const products = [
  { id: 1, name: 'Organic Vitamin C Serum', store: 'GlamByNadia', price: '8,500 XAF', stock: 14, rating: 4.9, category: 'Beauty' },
  { id: 2, name: 'Wireless ANC Headphones', store: 'Buea Tech Hub', price: '25,000 XAF', stock: 6, rating: 4.8, category: 'Electronics' },
  { id: 3, name: 'Classic Urban Sneakers', store: 'Kamer Kicks', price: '18,000 XAF', stock: 9, rating: 4.7, category: 'Fashion' },
  { id: 4, name: 'Smart Fitness Band Pro', store: 'Buea Tech Hub', price: '14,500 XAF', stock: 12, rating: 4.6, category: 'Electronics' },
];

export const Marketplace: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.store.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Marketplace Catalog</h1>
        <p className="text-xs text-gray-500 mt-0.5">Browse persistent storefronts across Buea &amp; Cameroon</p>
      </div>

      <div className="relative mb-5">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter products or stores..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-purple-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs flex flex-col justify-between">
            <div>
              <div className="h-36 bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 flex items-center justify-center">
                <ShoppingBag className="w-9 h-9 text-purple-600" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
                  <span>{item.store}</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                    <Star className="w-3 h-3 fill-amber-400" /> {item.rating}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">{item.name}</h3>
                <p className="text-xs text-emerald-600 font-medium mt-1">{item.stock} in stock</p>
              </div>
            </div>

            <div className="px-4 pb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-purple-600">{item.price}</span>
              <Link
                to="/cart"
                className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-700 transition"
              >
                Add to Cart
              </Link>
            </div>
          </div>
        ))}
      </div>
    </MainLayout>
  );
};