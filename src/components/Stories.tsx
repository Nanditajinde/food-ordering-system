'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { X, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';

export default function Stories() {
  const { restaurants, setActiveTab, setSelectedCategory } = useStore();
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [viewedStories, setViewedStories] = useState<{ [key: string]: boolean }>({});
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [progress, setProgress] = useState<number>(0);

  // Close story modal
  const closeStory = () => {
    setActiveStoryIdx(null);
    setActiveSlideIdx(0);
    setProgress(0);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
  };

  // Next slide
  const nextSlide = () => {
    if (activeStoryIdx === null) return;
    const currentRestaurant = restaurants[activeStoryIdx];
    const totalSlides = currentRestaurant.stories.length;

    if (activeSlideIdx < totalSlides - 1) {
      setActiveSlideIdx(activeSlideIdx + 1);
      setProgress(0);
    } else {
      // Move to next restaurant story if exists
      if (activeStoryIdx < restaurants.length - 1) {
        setActiveStoryIdx(activeStoryIdx + 1);
        setActiveSlideIdx(0);
        setProgress(0);
      } else {
        // Loop back or close
        closeStory();
      }
    }
  };

  // Prev slide
  const prevSlide = () => {
    if (activeStoryIdx === null) return;
    
    if (activeSlideIdx > 0) {
      setActiveSlideIdx(activeSlideIdx - 1);
      setProgress(0);
    } else {
      // Move to previous restaurant story if exists
      if (activeStoryIdx > 0) {
        setActiveStoryIdx(activeStoryIdx - 1);
        // Go to last slide of prev restaurant
        const prevRestaurant = restaurants[activeStoryIdx - 1];
        setActiveSlideIdx(prevRestaurant.stories.length - 1);
        setProgress(0);
      }
    }
  };

  // Play slide timer
  useEffect(() => {
    if (activeStoryIdx === null) return;

    // Reset progress
    setProgress(0);

    // Track viewed status
    const restId = restaurants[activeStoryIdx].id;
    setViewedStories((prev) => ({ ...prev, [restId]: true }));

    // Set 5s interval for slide
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      nextSlide();
    }, 5000);

    // Smooth progress updates (every 50ms)
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    progressIntervalRef.current = setInterval(() => {
      setProgress((old) => {
        if (old >= 100) return 100;
        return old + (100 / (5000 / 50));
      });
    }, 50);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [activeStoryIdx, activeSlideIdx]);

  return (
    <div className="w-full py-4 border-b border-dark-border/50">
      {/* Horizontal Story strip */}
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar px-4 py-1">
        {restaurants.map((rest, idx) => {
          const isViewed = viewedStories[rest.id];
          return (
            <button
              key={rest.id}
              onClick={() => {
                setActiveStoryIdx(idx);
                setActiveSlideIdx(0);
              }}
              className="flex flex-col items-center gap-1.5 focus:outline-none flex-shrink-0 cursor-pointer group"
            >
              {/* Outer ring */}
              <div
                className={`p-[3px] rounded-full transition-transform duration-300 group-hover:scale-105 ${
                  isViewed
                    ? 'border-2 border-gray-600'
                    : 'bg-gradient-to-tr from-brand-orange via-brand-pink to-brand-purple'
                }`}
              >
                {/* Avatar frame */}
                <div className="w-16 h-16 rounded-full overflow-hidden bg-dark-card border-2 border-dark-bg relative">
                  <img
                    src={rest.cover}
                    alt={rest.name}
                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'; }}
                    className="w-full h-full object-cover filter brightness-95 group-hover:brightness-100 transition-all duration-300"
                  />
                  {/* Plus badge on first avatar */}
                  {idx === 0 && (
                    <span className="absolute bottom-0 right-0 w-5 h-5 bg-brand-pink text-white rounded-full flex items-center justify-center text-[11px] font-bold border-2 border-dark-bg">
                      🔥
                    </span>
                  )}
                </div>
              </div>
              <span className="text-[11px] text-gray-300 font-medium tracking-wide max-w-[72px] truncate">
                {rest.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Story Player Modal */}
      {activeStoryIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
          {/* Main Container */}
          <div className="relative w-full max-w-md h-full md:h-[90vh] md:rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between bg-dark-card">
            
            {/* Story Image / Video */}
            <div className="absolute inset-0 -z-10">
              <img
                src={restaurants[activeStoryIdx].stories[activeSlideIdx]}
                alt="Story Content"
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80'; }}
                className="w-full h-full object-cover filter brightness-90 animate-fade-in"
              />
            </div>

            {/* Top Bar: Progress Bars + Info */}
            <div className="w-full p-4 bg-gradient-to-b from-black/80 to-transparent flex flex-col gap-3">
              {/* Custom Segmented Progress indicators */}
              <div className="flex gap-1.5 w-full">
                {restaurants[activeStoryIdx].stories.map((_, slideIdx) => {
                  let widthPercent = 0;
                  if (slideIdx < activeSlideIdx) widthPercent = 100;
                  if (slideIdx === activeSlideIdx) widthPercent = progress;

                  return (
                    <div key={slideIdx} className="h-1 bg-white/30 rounded-full flex-grow overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-75"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Restaurant Meta */}
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                    <img
                      src={restaurants[activeStoryIdx].cover}
                      alt={restaurants[activeStoryIdx].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold tracking-wide">
                      {restaurants[activeStoryIdx].name}
                    </h4>
                    <p className="text-[10px] text-gray-300">Daily Drop / Behind the Scenes</p>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={closeStory}
                  className="p-1 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Center Area: Navigation controls */}
            <div className="flex-grow flex items-center justify-between px-2 relative select-none">
              {/* Left trigger */}
              <button
                onClick={prevSlide}
                className="h-full w-1/3 flex items-center justify-start focus:outline-none cursor-pointer group"
              >
                <div className="p-2 rounded-full bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                  <ChevronLeft className="w-6 h-6 text-white" />
                </div>
              </button>

              {/* Right trigger */}
              <button
                onClick={nextSlide}
                className="h-full w-1/3 flex items-center justify-end focus:outline-none cursor-pointer group"
              >
                <div className="p-2 rounded-full bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity mr-2">
                  <ChevronRight className="w-6 h-6 text-white" />
                </div>
              </button>
            </div>

            {/* Bottom Panel: Hype Info and CTA */}
            <div className="w-full p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col items-center gap-4 text-center">
              <div className="max-w-xs">
                <span className="px-3 py-1 bg-brand-pink text-white text-[10px] font-extrabold rounded-full uppercase tracking-widest shadow-lg glow-pink">
                  🔥 Fresh Story Item
                </span>
                <p className="text-white text-sm font-semibold mt-3 tracking-wide drop-shadow-md">
                  "Smashed loaded waffles back on menu tonight at special price. Limit 2 per user!"
                </p>
              </div>

              {/* CTA button */}
              <button
                onClick={() => {
                  const rest = restaurants[activeStoryIdx];
                  const sampleDish = useStore.getState().dishes.find(d => d.restaurantId === rest.id) || useStore.getState().dishes[0];
                  useStore.getState().addToCart(sampleDish);
                  setActiveTab('swipe');
                  setSelectedCategory('All');
                  closeStory();
                }}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-brand-purple to-brand-pink hover:from-brand-pink hover:to-brand-orange text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all duration-300 hover:scale-102 glow-purple cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order Story Special Dish</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
