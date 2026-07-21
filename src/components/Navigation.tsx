'use client';

import React from 'react';
import { useStore } from '../store/useStore';
import { Flame, Users, Zap, Dices, User, MapPin } from 'lucide-react';

export default function Navigation() {
  const { activeTab, setActiveTab, currentOrder } = useStore();

  const navItems = [
    { id: 'swipe' as const, label: 'Swipe', icon: Flame, color: 'text-brand-pink' },
    { id: 'squad' as const, label: 'Squad', icon: Users, color: 'text-brand-purple' },
    { id: 'drops' as const, label: 'Drops', icon: Zap, color: 'text-brand-orange' },
    { id: 'chaos' as const, label: 'Chaos', icon: Dices, color: 'text-neon-blue' },
    { id: 'profile' as const, label: 'Profile', icon: User, color: 'text-indigo-400' },
  ];

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav className="flex items-center gap-1 md:gap-4 px-3 py-2 bg-dark-card/90 backdrop-blur-xl border border-dark-border/80 rounded-2xl shadow-2xl pointer-events-auto max-w-lg w-full justify-around relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all duration-300 relative group ${
                isActive 
                  ? 'scale-110 text-white font-semibold' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {/* Highlight background glow */}
              {isActive && (
                <div className="absolute inset-0 bg-white/5 rounded-xl blur-sm transition-all duration-300 -z-10" />
              )}
              
              <div className="relative">
                <Icon 
                  className={`w-6 h-6 transition-transform duration-300 group-hover:scale-110 ${
                    isActive ? item.color : ''
                  }`} 
                />
                {/* Visual indicator for notifications/status */}
                {item.id === 'swipe' && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand-pink rounded-full animate-pulse" />
                )}
              </div>
              
              <span className="text-[10px] mt-1 tracking-wider uppercase opacity-80 font-medium">
                {item.label}
              </span>

              {/* Slider Indicator line */}
              {isActive && (
                <div className="absolute bottom-0 w-8 h-[3px] bg-gradient-to-r from-brand-purple to-brand-pink rounded-full shadow-lg shadow-brand-pink/50 animate-bounce" />
              )}
            </button>
          );
        })}

        {/* Live Tracking Floating Shortcut */}
        {currentOrder && (
          <button
            onClick={() => setActiveTab('tracking')}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all duration-300 absolute -top-16 right-4 bg-gradient-to-r from-brand-purple to-brand-pink text-white shadow-xl glow-purple animate-pulse ${
              activeTab === 'tracking' ? 'scale-110 border border-white/20' : ''
            }`}
          >
            <MapPin className="w-5 h-5 animate-bounce" />
            <span className="text-[9px] font-bold tracking-widest uppercase mt-0.5">
              Live Order
            </span>
          </button>
        )}
      </nav>
    </div>
  );
}
