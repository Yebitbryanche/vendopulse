import React, { useState } from 'react';
import { Calendar, MapPin, Users, Sparkles, Check } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

const sampleEvents = [
  {
    id: 1,
    title: 'Molyko Campus Pop-Up Market',
    organizer: 'Buea Student Entrepreneurs',
    date: 'Sat, Jan 10 • 10:00 AM',
    location: 'UB Junction Plaza, Molyko, Buea',
    attendees: 145,
    tag: 'Live Market',
    description:
      'Shop directly from 30+ verified VendoPulse student merchants featuring fashion, tech gadgets, skincare, and local snacks.',
  },
  {
    id: 2,
    title: 'Weekend Flash Sale & Live Auction',
    organizer: 'GlamByNadia & Partners',
    date: 'Sun, Jan 11 • 3:00 PM',
    location: 'Online on VendoPulse Live',
    attendees: 89,
    tag: 'Flash Deals',
    description:
      'Up to 40% off beauty bundles and accessories with instant MTN MoMo and Orange Money checkout.',
  },
  {
    id: 3,
    title: 'AI Selling Masterclass for Local Merchants',
    organizer: 'VendoPulse Team',
    date: 'Wed, Jan 14 • 2:00 PM',
    location: 'College of Technology, Buea',
    attendees: 64,
    tag: 'Workshop',
    description:
      'Learn how to generate persuasive product listings with Gemini Flash AI and automate buyer Q&A.',
  },
];

export const Events: React.FC = () => {
  const [rsvpIds, setRsvpIds] = useState<number[]>([]);

  const toggleRsvp = (id: number) => {
    setRsvpIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <MainLayout>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pop-Up Markets &amp; Events</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Discover local vendor fairs, flash sales, and merchant workshops
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
          <Sparkles className="w-3.5 h-3.5" /> Buea
        </span>
      </div>

      <div className="space-y-4">
        {sampleEvents.map((event) => {
          const isGoing = rsvpIds.includes(event.id);
          return (
            <div
              key={event.id}
              className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 mb-1.5">
                    {event.tag}
                  </span>
                  <h2 className="text-base font-bold text-gray-900">{event.title}</h2>
                  <p className="text-xs text-gray-500">Hosted by {event.organizer}</p>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">{event.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  {event.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-purple-600" />
                  {event.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-purple-600" />
                  {event.attendees + (isGoing ? 1 : 0)} going
                </span>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => toggleRsvp(event.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    isGoing
                      ? 'bg-emerald-600 text-white'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {isGoing && <Check className="w-3.5 h-3.5" />}
                  <span>{isGoing ? 'Going' : 'RSVP / Join Event'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
};