'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { MapPin, Phone, MessageSquare, ChevronRight, Send, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function Tracking() {
  const { currentOrder, addRiderMessage, clearCurrentOrder } = useStore();
  const [chatOpen, setChatOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatOpen && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatOpen, currentOrder?.messages]);

  if (!currentOrder) {
    return (
      <div className="w-full max-w-md mx-auto h-full bg-dark-bg text-white pb-32 px-4 flex flex-col justify-center items-center text-center">
        <ShieldAlert className="w-12 h-12 text-gray-500 mb-4 animate-pulse" />
        <h3 className="text-lg font-bold">No Active Order</h3>
        <p className="text-xs text-gray-400 mt-2 max-w-xs">
          You don't have any active deliveries at the moment. Swipe some dishes, or complete a Squad split checkout!
        </p>
      </div>
    );
  }

  const { id, restaurantName, items, totalPrice, status, eta, riderName, riderCoords } = currentOrder;
  const [rx, ry] = riderCoords || [10, 80];

  // Coordinates on SVG map
  // Restaurant: x=40, y=50
  // Home: x=80, y=20
  // Rider: rx, ry
  
  const steps = [
    { label: 'Placed', key: 'placed' },
    { label: 'Kitchen', key: 'preparing' },
    { label: 'Rider', key: 'delivering' },
    { label: 'Arrived', key: 'arrived' }
  ];

  const currentStepIdx = steps.findIndex(s => s.key === status);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    addRiderMessage(inputText);
    setInputText('');
  };

  return (
    <div className="w-full max-w-6xl mx-auto h-full bg-dark-bg text-white pb-16 px-4 flex flex-col justify-start relative">
      
      {/* Header */}
      <div className="py-4 border-b border-dark-border/50 shrink-0 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-pink" />
            Live Tracking
          </h2>
          <p className="text-[10px] text-gray-400">Order ID: #{id}</p>
        </div>

        {status === 'arrived' && (
          <button
            onClick={clearCurrentOrder}
            className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            Done
          </button>
        )}
      </div>

      <div className="flex-grow overflow-y-auto no-scrollbar grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
        
        {/* Progress horizontal steps indicators */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-4 shadow-md flex justify-between relative">
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isActive = idx === currentStepIdx;

            return (
              <div key={step.key} className="flex flex-col items-center flex-1 z-10 relative">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border transition-all ${
                    isCompleted
                      ? 'bg-brand-pink border-brand-pink text-white glow-pink'
                      : 'bg-dark-surface border-dark-border text-gray-500'
                  } ${isActive ? 'scale-110 ring-2 ring-brand-pink/20 animate-pulse' : ''}`}
                >
                  {isCompleted && idx < currentStepIdx ? <CheckCircle2 className="w-4 h-4 fill-brand-pink text-white" /> : idx + 1}
                </span>
                <span className={`text-[9px] mt-1.5 font-bold uppercase tracking-wider ${isCompleted ? 'text-gray-200 font-extrabold' : 'text-gray-500'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
          {/* Progress bar line connecting dots */}
          <div className="absolute top-[28px] left-[12%] right-[12%] h-[2px] bg-dark-border -z-0">
            <div
              className="h-full bg-brand-pink transition-all duration-500"
              style={{ width: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* ETA & details panel card */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-4 flex justify-between items-center shadow-md">
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Estimated Arrival</span>
            <h3 className="text-xl font-black text-white mt-0.5">
              {status === 'arrived' ? '🎉 Food Has Arrived!' : `${eta} mins remaining`}
            </h3>
            <span className="text-[10px] text-brand-purple font-semibold">🏪 {restaurantName}</span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Total Price</span>
            <p className="text-sm font-black text-brand-orange mt-0.5">₹{totalPrice}</p>
          </div>
        </div>

        {/* Visual Animated SVG map path coordinates grid */}
        <div className="bg-dark-card border border-dark-border/80 rounded-3xl h-60 w-full relative overflow-hidden shadow-xl">
          <svg className="w-full h-full bg-dark-card" viewBox="0 0 100 100">
            {/* Grid mesh background mockup */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#221e35" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Neon street path overlays */}
            <path
              d="M 10 80 Q 25 70 40 50 T 80 20"
              fill="none"
              stroke="#2c273d"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Active completed path overlay glow */}
            <path
              d="M 10 80 Q 25 70 40 50 T 80 20"
              fill="none"
              stroke="url(#pathGradient)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="250"
              strokeDashoffset="0"
              className="animate-pulse"
            />
            
            <linearGradient id="pathGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9d4edd" />
              <stop offset="100%" stopColor="#ff007f" />
            </linearGradient>

            {/* Restaurant Marker [40, 50] */}
            <g transform="translate(40, 50)">
              <circle r="4.5" fill="#9d4edd" className="animate-ping opacity-60" />
              <circle r="3.5" fill="#9d4edd" stroke="#ffffff" strokeWidth="0.8" />
              <text y="-6" textAnchor="middle" fill="#9d4edd" fontSize="4.5" fontWeight="900" fontFamily="sans-serif">
                🏪 RESTAURANT
              </text>
            </g>

            {/* User House Pin Marker [80, 20] */}
            <g transform="translate(80, 20)">
              <circle r="4.5" fill="#ff007f" className="animate-ping opacity-60" />
              <circle r="3.5" fill="#ff007f" stroke="#ffffff" strokeWidth="0.8" />
              <text y="-6" textAnchor="middle" fill="#ff007f" fontSize="4.5" fontWeight="900" fontFamily="sans-serif">
                🏠 HOME
              </text>
            </g>

            {/* Rider Pin Coordinate Dot [rx, ry] */}
            <g transform={`translate(${rx}, ${ry})`}>
              <circle r="6" fill="#ff7b00" className="animate-pulse opacity-40" />
              <circle r="4" fill="#ff7b00" stroke="#ffffff" strokeWidth="1" />
              <text y="-6" textAnchor="middle" fill="#ff7b00" fontSize="5.5" fontWeight="900" fontFamily="sans-serif">
                🛵 RIDER
              </text>
            </g>
          </svg>

          {/* Flashing street navigation box overlay */}
          <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-sm border border-white/10 px-2 py-1 rounded-lg text-[9px] font-bold text-gray-300">
            📡 Live GPS Coordinates: [{rx.toFixed(0)}, {ry.toFixed(0)}]
          </div>
        </div>

        {/* Rider profile widget drawer with Chat Trigger CTA */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-4 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-brand-orange text-white flex items-center justify-center text-lg border border-white/10">
              🛵
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-wide">{riderName}</h4>
              <p className="text-[10px] text-gray-400">GrubTribe Hype Rider</p>
            </div>
          </div>

          <div className="flex gap-2">
            {/* Phone link trigger */}
            <a
              href="tel:+919876543210"
              className="w-10 h-10 rounded-xl bg-dark-surface border border-dark-border text-gray-300 flex items-center justify-center hover:border-brand-purple transition-all"
            >
              <Phone className="w-4.5 h-4.5" />
            </a>

            {/* Chat toggle trigger */}
            <button
              onClick={() => setChatOpen(true)}
              className="px-4 h-10 rounded-xl bg-gradient-to-r from-brand-purple to-brand-pink text-white font-bold text-xs flex items-center gap-1.5 shadow glow-purple"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </button>
          </div>
        </div>

      </div>

      {/* Chat drawer Modal Overlay */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
          <div className="w-full max-w-sm h-[500px] bg-dark-card border border-dark-border rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl relative">
            
            {/* Chat header */}
            <div className="p-4 bg-dark-surface border-b border-dark-border flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-brand-orange flex items-center justify-center text-sm">🛵</span>
                <div>
                  <h4 className="text-xs font-bold">{riderName}</h4>
                  <p className="text-[8px] text-green-400 font-bold uppercase tracking-wider animate-pulse">Online</p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="text-xs px-2.5 py-1 border border-dark-border hover:bg-dark-surface rounded-lg font-bold text-gray-400 hover:text-white"
              >
                Close
              </button>
            </div>

            {/* Chat logs messages list */}
            <div className="flex-grow p-4 overflow-y-auto no-scrollbar flex flex-col gap-3">
              {currentOrder.messages.map((msg, idx) => {
                const isRider = msg.sender === 'rider';
                return (
                  <div
                    key={idx}
                    className={`flex flex-col max-w-[80%] ${
                      isRider ? 'self-start items-start' : 'self-end items-end'
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                        isRider
                          ? 'bg-dark-surface border border-dark-border text-gray-200 rounded-tl-none'
                          : 'bg-gradient-to-r from-brand-purple to-brand-pink text-white rounded-tr-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-gray-500 mt-1 px-1">{msg.time}</span>
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat input submit footer */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-dark-border bg-dark-surface flex gap-2">
              <input
                type="text"
                placeholder="Ask delivery status, request gate drop..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-grow bg-dark-card border border-dark-border rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-pink text-white placeholder-gray-500"
              />
              <button
                type="submit"
                className="w-10 h-10 bg-brand-pink hover:bg-brand-pink/95 text-white flex items-center justify-center rounded-xl shadow shadow-brand-pink/20 transition-all cursor-pointer"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
