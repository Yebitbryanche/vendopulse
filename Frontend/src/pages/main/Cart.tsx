import React, { useState } from 'react';
import { CheckCircle2, Truck, CreditCard, Smartphone } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

export const Cart: React.FC = () => {
  const [paymentMethod, setPaymentMethod] = useState<'mtn' | 'orange' | 'card'>('mtn');
  const [orderPlaced, setOrderPlaced] = useState(false);

  return (
    <MainLayout>
      <h1 className="text-xl font-bold text-gray-900 mb-4">Cart &amp; Order Checkout</h1>

      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4 mb-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Organic Shea &amp; Vitamin C Serum</h3>
            <p className="text-xs text-gray-500">Qty: 1 • Sold by GlamByNadia</p>
          </div>
          <span className="text-sm font-bold text-purple-600">8,500 XAF</span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>Buea Local Delivery</span>
          <span>1,000 XAF</span>
        </div>

        <div className="flex items-center justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
          <span>Total</span>
          <span className="text-purple-600">9,500 XAF</span>
        </div>

        {/* Payment Method Selector */}
        <div className="pt-2">
          <p className="text-xs font-semibold text-gray-700 mb-2">Select Payment Method</p>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setPaymentMethod('mtn')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer ${
                paymentMethod === 'mtn'
                  ? 'border-amber-400 bg-amber-50 text-amber-900'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <Smartphone className="w-4 h-4 text-amber-500" />
              <span>MTN MoMo</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('orange')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer ${
                paymentMethod === 'orange'
                  ? 'border-orange-500 bg-orange-50 text-orange-900'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <Smartphone className="w-4 h-4 text-orange-500" />
              <span>Orange</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer ${
                paymentMethod === 'card'
                  ? 'border-purple-600 bg-purple-50 text-purple-900'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <CreditCard className="w-4 h-4 text-purple-600" />
              <span>MasterCard</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOrderPlaced(true)}
          className="w-full rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 transition cursor-pointer"
        >
          Confirm &amp; Pay 9,500 XAF
        </button>
      </div>

      {/* Real-Time Delivery Order Tracker */}
      {orderPlaced && (
        <div className="bg-white rounded-2xl border-2 border-emerald-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Order #VP-1042 Confirmed!</span>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-purple-600" /> Live Delivery Status Tracker
          </p>
          <div className="grid grid-cols-4 gap-2 pt-2 text-center text-[11px] font-semibold">
            <div className="rounded-lg bg-purple-600 text-white py-2">Pending</div>
            <div className="rounded-lg bg-purple-100 text-purple-700 py-2">Dispatched</div>
            <div className="rounded-lg bg-gray-100 text-gray-400 py-2">In Transit</div>
            <div className="rounded-lg bg-gray-100 text-gray-400 py-2">Delivered</div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};