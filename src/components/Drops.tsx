'use client';

import React, { useEffect, useState } from 'react';
import { useStore, Drop } from '../store/useStore';
import { Zap, Bell, BellOff, ShoppingBag, Flame, Sparkles } from 'lucide-react';

export default function Drops() {
  const { drops, toggleDropReminder, purchaseDrop, placeOrder, tickDrops } = useStore();
  const [, setTick] = useState(0);

  // Interval for ticking timers and stock
  useEffect(() => {
    const interval = setInterval(() => {
      tickDrops();
      setTick((t) => t + 1); // trigger local rerender
    }, 1000);
    return () => clearInterval(interval);
  }, [tickDrops]);

  // Format countdown string
  const getCountdownString = (drop: Drop) => {
    const diff = drop.startTime - Date.now();
    if (diff <= 0) return '00:00:00';

    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    const pad = (num: number) => String(num).padStart(2, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="w-full max-w-6xl mx-auto h-full bg-dark-bg text-white pb-16 px-4 flex flex-col justify-start">
      
      {/* Header */}
      <div className="py-4 border-b border-dark-border/50 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <Zap className="w-5 h-5 text-brand-orange fill-brand-orange/20 animate-pulse" />
            Drop Culture
          </h2>
          <p className="text-[10px] text-gray-400">Exclusive street-food drops. Limited stock.</p>
        </div>
        <span className="px-3 py-1 bg-dark-card border border-dark-border text-xs rounded-full text-brand-orange font-bold animate-pulse">
          ⚡ Live Countdowns
        </span>
      </div>

      {/* Drops container list */}
      <div className="flex-grow overflow-y-auto no-scrollbar grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {drops.map((drop) => {
          const isLive = drop.status === 'live';
          const isUpcoming = drop.status === 'upcoming';
          const isSoldOut = drop.status === 'sold-out' || drop.quantityLeft <= 0;

          // Quantity left bar percentage
          const percentRemaining = Math.max(0, Math.min(100, (drop.quantityLeft / drop.totalQuantity) * 100));

          return (
            <div
              key={drop.id}
              className={`bg-dark-card border rounded-3xl overflow-hidden shadow-xl transition-all duration-300 relative ${
                isLive
                  ? 'border-brand-orange/40 glow-orange'
                  : 'border-dark-border/80'
              }`}
            >
              {/* Photo section */}
              <div className="relative h-48 w-full bg-zinc-800">
                <img src={drop.image} alt={drop.name} className="w-full h-full object-cover" />
                
                {/* Black Overlay to ensure text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Badges indicators floating */}
                <div className="absolute top-3 left-3 flex gap-2">
                  {isLive && (
                    <span className="px-2.5 py-1 bg-brand-orange text-white text-[9px] font-extrabold uppercase rounded-full tracking-widest flex items-center gap-1 shadow-lg animate-pulse">
                      <Flame className="w-3 h-3 fill-white" /> Live Now
                    </span>
                  )}
                  {isUpcoming && (
                    <span className="px-2.5 py-1 bg-brand-purple text-white text-[9px] font-extrabold uppercase rounded-full tracking-widest shadow-lg">
                      ⏰ Drop Coming
                    </span>
                  )}
                  {isSoldOut && (
                    <span className="px-2.5 py-1 bg-gray-600 text-white text-[9px] font-extrabold uppercase rounded-full tracking-widest shadow-lg">
                      💀 Sold Out
                    </span>
                  )}
                </div>

                {/* Countdown display */}
                {!isSoldOut && (
                  <div className="absolute bottom-3 right-3 px-3 py-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-xl text-center shadow-lg">
                    <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-widest leading-none">
                      {isLive ? 'Ends In' : 'Opens In'}
                    </span>
                    <span className="text-sm font-black tracking-widest text-brand-orange font-mono">
                      {getCountdownString(drop)}
                    </span>
                  </div>
                )}

                {/* Title & Restaurant bottom overlay */}
                <div className="absolute bottom-3 left-3 text-white">
                  <span className="text-[10px] text-brand-orange font-bold uppercase tracking-wider block">
                    🏪 {drop.restaurantName}
                  </span>
                  <h3 className="text-lg font-bold tracking-wide mt-0.5 leading-tight">{drop.name}</h3>
                </div>
              </div>

              {/* Details card content */}
              <div className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                  <span className="flex items-center gap-1 text-brand-orange animate-pulse">
                    🔥 142 foodies currently viewing this drop
                  </span>
                  <span className="text-gray-500">Limited Supply</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{drop.description}</p>

                {/* Stock tracker bar (Only for Live / Sold-out) */}
                {!isUpcoming && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wider">
                      <span className="text-gray-400">Stock Availability</span>
                      <span className={isSoldOut ? 'text-gray-500' : 'text-brand-orange'}>
                        {isSoldOut ? '0 / 0 portions left' : `${drop.quantityLeft} / ${drop.totalQuantity} portions left`}
                      </span>
                    </div>
                    <div className="h-2 bg-dark-surface border border-dark-border/40 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          percentRemaining < 25 ? 'bg-red-500 animate-pulse' : 'bg-brand-orange'
                        }`}
                        style={{ width: `${isSoldOut ? 0 : percentRemaining}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Price and CTA bottom bar */}
                <div className="flex items-center justify-between mt-2 pt-3 border-t border-dark-border/40">
                  <div>
                    <span className="text-[9px] text-gray-500 font-bold block uppercase tracking-widest">Premium Price</span>
                    <span className="text-xl font-black text-brand-orange">₹{drop.price}</span>
                  </div>

                  {/* CTAs conditional rendering */}
                  {isLive && !isSoldOut && (
                    <button
                      onClick={() => {
                        purchaseDrop(drop.id);
                        // Instant checkout simulation
                        const mockDish = {
                          id: drop.id,
                          name: drop.name,
                          price: drop.price,
                          description: drop.description,
                          image: drop.image,
                          restaurantId: 'drop_r',
                          restaurantName: drop.restaurantName,
                          vibes: ['🔥 Hype Drop', '💸 Worth it'],
                          diet: 'non-veg' as const,
                          category: 'Drops',
                          preparationTime: 20
                        };
                        useStore.getState().addToCart(mockDish);
                        placeOrder(false); // checkout solo
                      }}
                      className="px-6 py-2.5 bg-gradient-to-r from-brand-orange to-brand-pink hover:from-brand-pink hover:to-brand-purple text-xs font-black uppercase tracking-wider rounded-xl shadow-lg glow-orange hover:scale-103 active:scale-97 transition-all flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Grab Portion
                    </button>
                  )}

                  {isUpcoming && (
                    <button
                      onClick={() => toggleDropReminder(drop.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                        drop.reminderSet
                          ? 'bg-brand-purple/10 border-brand-purple text-brand-purple'
                          : 'bg-dark-surface border-dark-border hover:border-brand-purple text-gray-300 hover:text-white'
                      }`}
                    >
                      {drop.reminderSet ? (
                        <>
                          <BellOff className="w-4 h-4" />
                          <span>Reminder Set</span>
                        </>
                      ) : (
                        <>
                          <Bell className="w-4 h-4 text-brand-purple" />
                          <span>Remind Me</span>
                        </>
                      )}
                    </button>
                  )}

                  {isSoldOut && (
                    <button
                      disabled
                      className="px-6 py-2.5 bg-zinc-800 text-zinc-500 text-xs font-black uppercase tracking-wider rounded-xl border border-zinc-700 cursor-not-allowed flex items-center gap-1.5"
                    >
                      <span>Sold Out</span>
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
