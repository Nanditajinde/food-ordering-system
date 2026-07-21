'use client';

import React, { useState, useMemo } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { useStore, Dish } from '../store/useStore';
import { Heart, X, Sparkles, Search, CheckCircle, Users, Store, Star, MapPin, Clock, ArrowRight } from 'lucide-react';

export default function MoodSwipe() {
  const {
    dishes,
    restaurants,
    addToCart,
    addToSquadCart,
    inSquad,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    voteDishVibe
  } = useStore();

  const [discoveryMode, setDiscoveryMode] = useState<'swipe' | 'search' | 'restaurants'>('swipe');
  const [moodFilter, setMoodFilter] = useState<'all' | 'comfort' | 'gym' | '3am'>('all');
  const [swipeIndex, setSwipeIndex] = useState<number>(0);
  const [swipeFeedback, setSwipeFeedback] = useState<'like' | 'nope' | null>(null);

  // Fallback image helper
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80';
  };

  // Categories list
  const categories = ['All', 'Fusion', 'Healthy', 'Biryani', 'Desserts'];

  // Filter dishes by mood
  const filteredSwipeDishes = useMemo(() => {
    return dishes.filter((dish) => {
      if (moodFilter === 'comfort') {
        return dish.vibes.includes('🔥 Slaps') || dish.category === 'Desserts';
      }
      if (moodFilter === 'gym') {
        return dish.vibes.includes('🌱 Guilt-free');
      }
      if (moodFilter === '3am') {
        return dish.category === 'Fusion' || dish.vibes.includes('🥵 Spicy AF');
      }
      return true;
    });
  }, [dishes, moodFilter]);

  // Current card to display
  const currentCard = useMemo(() => {
    if (swipeIndex >= filteredSwipeDishes.length) return null;
    return filteredSwipeDishes[filteredSwipeDishes.length - 1 - swipeIndex];
  }, [filteredSwipeDishes, swipeIndex]);

  // Framer Motion values for drag physics
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);
  const cardControls = useAnimation();

  // Handle Swipe logic
  const handleSwipeAction = (direction: 'left' | 'right', dish: Dish) => {
    if (direction === 'right') {
      setSwipeFeedback('like');
      if (inSquad) {
        addToSquadCart(dish);
      } else {
        addToCart(dish);
      }
    } else {
      setSwipeFeedback('nope');
    }

    setTimeout(() => {
      setSwipeIndex((prev) => prev + 1);
      setSwipeFeedback(null);
      x.set(0);
    }, 200);
  };

  // Button trigger left
  const triggerSwipeLeft = async () => {
    if (!currentCard) return;
    await cardControls.start({ x: -300, rotate: -20, transition: { duration: 0.2 } });
    handleSwipeAction('left', currentCard);
  };

  // Button trigger right
  const triggerSwipeRight = async () => {
    if (!currentCard) return;
    await cardControls.start({ x: 300, rotate: 20, transition: { duration: 0.2 } });
    handleSwipeAction('right', currentCard);
  };

  // Search Grid filter
  const filteredSearchDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchSearch =
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.restaurantName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = selectedCategory === 'All' || dish.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [dishes, searchQuery, selectedCategory]);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col h-full bg-dark-bg text-white pb-16">
      
      {/* 3-Way Discovery Mode Feed Toggle Bar */}
      <div className="flex px-4 mt-2">
        <div className="flex bg-dark-card border border-dark-border p-1.5 w-full rounded-2xl relative shadow-md gap-1">
          <button
            onClick={() => setDiscoveryMode('swipe')}
            className={`flex-1 py-2.5 text-xs tracking-wider uppercase font-extrabold rounded-xl transition-all duration-300 relative cursor-pointer ${
              discoveryMode === 'swipe'
                ? 'text-white bg-gradient-to-r from-brand-purple to-brand-pink shadow-md shadow-brand-pink/20 glow-pink'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Mood Swipe
            </span>
          </button>

          <button
            onClick={() => setDiscoveryMode('search')}
            className={`flex-1 py-2.5 text-xs tracking-wider uppercase font-extrabold rounded-xl transition-all duration-300 cursor-pointer ${
              discoveryMode === 'search'
                ? 'text-white bg-gradient-to-r from-brand-purple to-brand-pink shadow-md shadow-brand-pink/20 glow-pink'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <Search className="w-4 h-4" />
              Search Menu
            </span>
          </button>

          <button
            onClick={() => setDiscoveryMode('restaurants')}
            className={`flex-1 py-2.5 text-xs tracking-wider uppercase font-extrabold rounded-xl transition-all duration-300 cursor-pointer ${
              discoveryMode === 'restaurants'
                ? 'text-white bg-gradient-to-r from-brand-purple to-brand-pink shadow-md shadow-brand-pink/20 glow-pink'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <Store className="w-4 h-4 text-brand-orange" />
              Explore Restaurants ({restaurants.length})
            </span>
          </button>
        </div>
      </div>

      {discoveryMode === 'swipe' ? (
        /* Swipe Mode View */
        <div className="flex-grow flex flex-col justify-between px-4 mt-6">
          
          {/* Mood Filters */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {[
              { id: 'all', label: 'All Moods', icon: '🍲' },
              { id: 'comfort', label: 'Comfort Food', icon: '🧸' },
              { id: 'gym', label: 'Gym Protein', icon: '💪' },
              { id: '3am', label: '3am Snack', icon: '😈' }
            ].map((mood) => (
              <button
                key={mood.id}
                onClick={() => {
                  setMoodFilter(mood.id as any);
                  setSwipeIndex(0);
                }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-bold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  moodFilter === mood.id
                    ? 'border-brand-pink bg-brand-pink/10 text-brand-pink glow-pink'
                    : 'border-dark-border bg-dark-card text-gray-400 hover:text-white'
                }`}
              >
                <span>{mood.icon}</span>
                <span>{mood.label}</span>
              </button>
            ))}
          </div>

          {/* Cards Frame */}
          <div className="flex-grow flex items-center justify-center relative mt-6 min-h-[380px] md:min-h-[440px]">
            {currentCard ? (
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                style={{ x, rotate, opacity }}
                animate={cardControls}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 70 || info.velocity.x > 250) {
                    handleSwipeAction('right', currentCard);
                  } else if (info.offset.x < -70 || info.velocity.x < -250) {
                    handleSwipeAction('left', currentCard);
                  } else {
                    cardControls.start({ x: 0, rotate: 0, transition: { type: 'spring', stiffness: 200 } });
                  }
                }}
                className="absolute w-full h-full max-w-sm bg-dark-card border border-dark-border/80 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between cursor-grab active:cursor-grabbing glow-purple"
              >
                {/* Visual swipe feedback banners */}
                {swipeFeedback === 'like' && (
                  <div className="absolute top-12 right-6 z-10 px-4 py-1.5 bg-green-500 text-white font-extrabold text-lg uppercase tracking-wider rounded-xl rotate-12 shadow-lg scale-110">
                    WANT IT!
                  </div>
                )}
                {swipeFeedback === 'nope' && (
                  <div className="absolute top-12 left-6 z-10 px-4 py-1.5 bg-red-500 text-white font-extrabold text-lg uppercase tracking-wider rounded-xl -rotate-12 shadow-lg scale-110">
                    SKIP
                  </div>
                )}

                {/* Dish Photo */}
                <div className="relative w-full h-[55%] bg-zinc-800">
                  <img
                    src={currentCard.image}
                    alt={currentCard.name}
                    onError={handleImgError}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  
                  {/* Restaurant badge */}
                  <span className="absolute bottom-3 left-3 px-3 py-1 bg-black/75 backdrop-blur-md text-[10px] text-gray-200 rounded-full font-bold uppercase tracking-wider border border-white/10 flex items-center gap-1">
                    🏪 {currentCard.restaurantName}
                  </span>

                  {/* Veg / Non-Veg Indicator */}
                  <span
                    className={`absolute top-3 right-3 w-5 h-5 rounded border flex items-center justify-center bg-black/60 ${
                      currentCard.diet === 'veg' 
                        ? 'border-green-500 text-green-500' 
                        : currentCard.diet === 'vegan'
                        ? 'border-blue-500 text-blue-500'
                        : 'border-red-500 text-red-500'
                    }`}
                  >
                    <span className="text-[10px] font-black">●</span>
                  </span>
                </div>

                {/* Content details */}
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    {/* Vibes tags & Eco badges */}
                    <div className="flex gap-1.5 flex-wrap mb-2">
                      {currentCard.vibes.map((v, i) => (
                        <button
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            voteDishVibe(currentCard.id, v);
                          }}
                          className="px-2.5 py-0.5 bg-dark-surface hover:bg-brand-pink/20 border border-dark-border hover:border-brand-pink text-gray-300 hover:text-white text-[10px] font-bold rounded-full tracking-wide transition-all cursor-pointer flex items-center gap-1"
                        >
                          <span>{v}</span>
                          <span className="text-[8px] opacity-70">👍</span>
                        </button>
                      ))}
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-bold rounded-full tracking-wide">
                        🌱 Cloud Kitchen
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 mt-1">
                      <h3 className="text-xl font-bold tracking-wide leading-tight truncate">
                        {currentCard.name}
                      </h3>
                      <span className="text-lg font-black text-brand-orange shrink-0">
                        ₹{currentCard.price}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 mt-2 line-clamp-3 leading-relaxed">
                      {currentCard.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-dark-border/40 pt-3 text-[11px] text-gray-400">
                    <span>⏱️ Ready in {currentCard.preparationTime} mins</span>
                    {inSquad && (
                      <span className="text-brand-purple font-bold flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Squad Active
                      </span>
                    )}
                  </div>
                </div>

              </motion.div>
            ) : (
              /* Empty stack fallback */
              <div className="flex flex-col items-center justify-center text-center p-6 bg-dark-card border border-dark-border/60 rounded-3xl max-w-sm w-full h-[400px] shadow-lg">
                <span className="text-5xl mb-4 animate-bounce">🍕</span>
                <h3 className="text-lg font-bold">No More Dishes left in this Mood!</h3>
                <p className="text-xs text-gray-400 mt-2 max-w-[240px]">
                  Swipe index has hit the bottom. Try selecting a different mood, or reset swipes!
                </p>
                <button
                  onClick={() => setSwipeIndex(0)}
                  className="mt-6 px-6 py-2.5 bg-gradient-to-r from-brand-purple to-brand-pink text-xs font-extrabold rounded-2xl tracking-wider uppercase glow-purple hover:scale-105 transition-transform cursor-pointer"
                >
                  Reset Swipes
                </button>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {currentCard && (
            <div className="flex justify-center items-center gap-4 mt-4 mb-2">
              <button
                onClick={triggerSwipeLeft}
                title="Skip Dish"
                className="w-12 h-12 rounded-full bg-dark-surface border border-red-500/30 text-red-500 flex items-center justify-center shadow-lg hover:bg-red-500/10 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>

              <button
                onClick={() => {
                  if (inSquad) {
                    addToSquadCart(currentCard);
                  } else {
                    addToCart(currentCard);
                  }
                }}
                className="px-5 py-3 rounded-2xl bg-dark-surface border border-brand-pink text-brand-pink hover:bg-brand-pink hover:text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>🛒 Add to Cart</span>
              </button>

              <button
                onClick={triggerSwipeRight}
                title="Like Dish"
                className="w-14 h-14 rounded-full bg-gradient-to-r from-brand-purple to-brand-pink text-white flex items-center justify-center shadow-xl hover:shadow-brand-pink/20 active:scale-95 transition-all duration-200 glow-purple cursor-pointer"
              >
                <Heart className="w-7 h-7 fill-white" />
              </button>
            </div>
          )}

        </div>
      ) : discoveryMode === 'search' ? (
        /* Traditional Search View */
        <div className="flex-grow flex flex-col px-4 mt-6">
          
          {/* Search Input bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search dishes, tags, or restaurants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-card border border-dark-border rounded-2xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-brand-pink focus:ring-1 focus:ring-brand-pink transition-colors text-white placeholder-gray-500"
            />
          </div>

          {/* Categories strip */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 mt-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                  selectedCategory === cat
                    ? 'border-brand-purple bg-brand-purple/10 text-brand-purple'
                    : 'border-dark-border bg-dark-card text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Dishes grid list */}
          <div className="flex-grow overflow-y-auto no-scrollbar mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSearchDishes.length > 0 ? (
              filteredSearchDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="bg-dark-card border border-dark-border/80 rounded-2xl p-3 flex gap-3 shadow-md hover:border-dark-border transition-colors relative"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-20 bg-zinc-800 rounded-xl overflow-hidden shrink-0">
                    <img 
                      src={dish.image} 
                      alt={dish.name} 
                      onError={handleImgError}
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  
                  {/* Details */}
                  <div className="flex-grow flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm tracking-wide truncate pr-2">
                          {dish.name}
                        </h4>
                        <span className="text-sm font-black text-brand-orange shrink-0">
                          ₹{dish.price}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                        {dish.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-dark-border/40">
                      <span className="text-[9px] text-gray-500 font-medium">🏪 {dish.restaurantName}</span>
                      
                      <button
                        onClick={() => {
                          if (inSquad) {
                            addToSquadCart(dish);
                          } else {
                            addToCart(dish);
                          }
                        }}
                        className="px-3 py-1.5 bg-dark-surface border border-brand-pink/50 hover:bg-brand-pink text-brand-pink hover:text-white rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer"
                      >
                        {inSquad ? 'Add Squad' : 'Add Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-400 col-span-full">
                <p>No dishes found matching filters.</p>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Explore Restaurants Desktop Grid View */
        <div className="flex-grow flex flex-col px-4 mt-6">
          <div className="flex justify-between items-center mb-4 border-b border-dark-border/40 pb-3">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Store className="w-5 h-5 text-brand-orange" />
                Featured Partner Kitchens & Cloud Restaurants
              </h3>
              <p className="text-xs text-gray-400">Discover top-rated food creator spots and behind-the-scenes stories</p>
            </div>
            <span className="text-xs font-bold text-brand-pink bg-brand-pink/10 px-3 py-1 rounded-full border border-brand-pink/30">
              6 Verified Kitchens
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((rest) => (
              <div
                key={rest.id}
                className="bg-dark-card border border-dark-border/80 rounded-3xl overflow-hidden shadow-xl hover:border-brand-purple/50 transition-all group flex flex-col justify-between"
              >
                <div>
                  {/* Restaurant Cover Image */}
                  <div className="relative h-44 w-full bg-zinc-800">
                    <img 
                      src={rest.cover} 
                      alt={rest.name} 
                      onError={handleImgError}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    
                    {/* Rating badge */}
                    <span className="absolute top-3 right-3 px-3 py-1 bg-black/80 backdrop-blur-md text-white text-xs font-black rounded-full flex items-center gap-1 border border-white/10">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rest.rating}
                    </span>

                    {/* ETA badge */}
                    <span className="absolute bottom-3 left-3 px-3 py-1 bg-brand-purple/80 backdrop-blur-md text-white text-[10px] font-extrabold rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {rest.eta || '20-25 mins'}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex flex-col gap-2">
                    <h4 className="text-lg font-bold tracking-wide text-white group-hover:text-brand-pink transition-colors">
                      {rest.name}
                    </h4>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-400 font-semibold">
                      <span className="flex items-center gap-1 text-gray-300">
                        <MapPin className="w-3.5 h-3.5 text-brand-pink" />
                        {rest.location || 'Bengaluru Central'}
                      </span>
                      <span>•</span>
                      <span className="text-brand-orange">{rest.cuisine || 'Fusion Special'}</span>
                    </div>

                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      Famous for loaded fusion boxes, fresh ingredients, and authentic 24-hour behind-the-scenes stories.
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-5 pt-0 flex gap-2 border-t border-dark-border/40 mt-3 pt-3">
                  <button
                    onClick={() => {
                      setSearchQuery(rest.name);
                      setDiscoveryMode('search');
                    }}
                    className="flex-grow py-2.5 bg-dark-surface hover:bg-brand-purple border border-dark-border text-white text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View Menu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
