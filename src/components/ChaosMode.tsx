'use client';

import React, { useState, useEffect } from 'react';
import { useStore, Dish } from '../store/useStore';
import { Dices, Sparkles, AlertCircle, ShoppingBag, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ChaosMode() {
  const { dishes, addToCart, placeOrder } = useStore();
  
  const [budget, setBudget] = useState<number>(300);
  const [diet, setDiet] = useState<'veg' | 'non-veg' | 'all'>('all');
  
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasWinner, setHasWinner] = useState(false);
  const [winnerDish, setWinnerDish] = useState<Dish | null>(null);
  
  const [rollItems, setRollItems] = useState<Dish[]>([]);

  // Create duplicate list to make the scrolling endless
  useEffect(() => {
    // Shuffle dishes
    const shuffled = [...dishes].sort(() => 0.5 - Math.random());
    // Duplicate to fill vertical height for slot animation
    setRollItems([...shuffled, ...shuffled, ...shuffled]);
  }, [dishes, isSpinning]);

  const triggerChaosRoll = () => {
    setIsSpinning(true);
    setHasWinner(false);
    setWinnerDish(null);

    // Filter matching dishes
    const candidates = dishes.filter((dish) => {
      const matchBudget = dish.price <= budget;
      const matchDiet = diet === 'all' || dish.diet === diet;
      return matchBudget && matchDiet;
    });

    setTimeout(() => {
      setIsSpinning(false);
      
      if (candidates.length > 0) {
        const selected = candidates[Math.floor(Math.random() * candidates.length)];
        setWinnerDish(selected);
        setHasWinner(true);
        // Fire confetti on selection
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#9d4edd', '#ff007f', '#ff7b00', '#4cc9f0']
        });
      } else {
        setWinnerDish(null);
        setHasWinner(true); // show "no matches" state
      }
    }, 3000); // 3 seconds roll
  };

  return (
    <div className="w-full max-w-4xl mx-auto h-full bg-dark-bg text-white pb-16 px-4 flex flex-col justify-start">
      
      {/* Header */}
      <div className="py-4 border-b border-dark-border/50 shrink-0">
        <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
          <Dices className="w-5 h-5 text-neon-blue" />
          Chaos Mode
        </h2>
        <p className="text-[10px] text-gray-400">Can't decide? Let the food roulette wheel spin.</p>
      </div>

      {!isSpinning && !hasWinner ? (
        /* Setup Configuration screen */
        <div className="flex-grow flex flex-col justify-center py-6">
          <div className="bg-dark-card border border-dark-border/80 rounded-3xl p-6 shadow-xl flex flex-col gap-6 max-w-sm mx-auto w-full relative overflow-hidden glow-purple">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 border-b border-dark-border/40 pb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-neon-blue" />
              Roulette Filters
            </h3>

            {/* Diet Filter toggles */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">Diet preference</span>
              <div className="flex bg-dark-surface p-1 rounded-xl border border-dark-border">
                {[
                  { id: 'all', label: 'All Foods' },
                  { id: 'veg', label: 'Veg' },
                  { id: 'non-veg', label: 'Non-Veg' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setDiet(item.id as any)}
                    className={`flex-grow py-2 text-xs font-bold rounded-lg transition-all ${
                      diet === item.id
                        ? 'bg-dark-card text-neon-blue border border-dark-border shadow'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget Slider */}
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between items-center text-[10px] text-gray-500 font-extrabold uppercase tracking-widest">
                <span>Max Budget</span>
                <span className="text-neon-blue font-black text-sm">₹{budget}</span>
              </div>
              <input
                type="range"
                min="150"
                max="500"
                step="25"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-1 bg-dark-surface rounded-lg appearance-none cursor-pointer accent-neon-blue border border-dark-border/60"
              />
              <div className="flex justify-between text-[9px] text-gray-600 font-bold px-1">
                <span>₹150</span>
                <span>₹300</span>
                <span>₹500</span>
              </div>
            </div>

            {/* Big Spin button */}
            <button
              onClick={triggerChaosRoll}
              className="w-full mt-2 py-4 bg-gradient-to-r from-neon-blue via-brand-purple to-brand-pink text-white font-extrabold text-xs tracking-wider uppercase rounded-2xl shadow-xl hover:scale-102 transition-transform glow-pink"
            >
              🎰 Spin Food Roulette
            </button>
          </div>
        </div>
      ) : isSpinning ? (
        /* Slot Machine Rolling animation screen */
        <div className="flex-grow flex flex-col justify-center items-center py-6">
          <div className="w-72 h-80 bg-dark-card border-4 border-neon-blue/80 rounded-3xl overflow-hidden relative shadow-2xl flex items-center justify-center glow-purple">
            
            {/* Roulette Spinning Window */}
            <div className="absolute inset-x-0 h-40 flex flex-col items-center overflow-hidden border-y-2 border-dark-border/80 bg-dark-bg/60 select-none">
              <div className="animate-slot-roll flex flex-col gap-6 py-6 w-full items-center">
                {rollItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-full object-cover border border-white/10" />
                    <span className="text-xs font-bold mt-1 text-center truncate w-48 text-gray-300">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Targeting overlay pointer lines */}
            <div className="absolute inset-x-0 h-0.5 bg-brand-pink/70 shadow-lg glow-pink pointer-events-none" />

            {/* Neon flashing indicator */}
            <div className="absolute top-4 font-black tracking-widest text-[10px] text-neon-blue uppercase animate-pulse">
              ROLLING DISHES...
            </div>
            
            {/* Spinning lights around border mockup */}
            <div className="absolute inset-2 border border-dashed border-neon-blue/20 rounded-2xl pointer-events-none animate-spin" style={{ animationDuration: '20s' }} />
          </div>
        </div>
      ) : (
        /* Winner / Result screen */
        <div className="flex-grow flex flex-col justify-center items-center py-6">
          {winnerDish ? (
            /* Selected dish card */
            <div className="bg-dark-card border-2 border-brand-pink/50 rounded-3xl p-5 shadow-2xl max-w-sm w-full glow-pink flex flex-col gap-4 text-center">
              <div>
                <span className="px-3 py-1 bg-brand-pink text-white text-[9px] font-extrabold uppercase tracking-widest rounded-full shadow glow-pink inline-flex items-center gap-1">
                  ✨ Winner Selected!
                </span>
                <span className="text-xs text-gray-400 block mt-2">The Food Gods have spoken:</span>
              </div>

              {/* Photo frame */}
              <div className="w-32 h-32 rounded-2xl overflow-hidden mx-auto border-2 border-dark-border/80 shadow-md">
                <img src={winnerDish.image} alt={winnerDish.name} className="w-full h-full object-cover" />
              </div>

              <div>
                <h3 className="text-xl font-bold tracking-wide">{winnerDish.name}</h3>
                <span className="text-[10px] text-brand-orange font-bold uppercase mt-1 block">🏪 {winnerDish.restaurantName}</span>
                <span className="text-xl font-black text-brand-orange mt-2 block">₹{winnerDish.price}</span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed max-w-[240px] mx-auto line-clamp-3">
                {winnerDish.description}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mt-2 border-t border-dark-border/40 pt-4">
                {/* Instant Checkout */}
                <button
                  onClick={() => {
                    addToCart(winnerDish);
                    placeOrder(false); // checkout instantly
                  }}
                  className="py-3 bg-gradient-to-r from-neon-blue to-brand-purple text-white font-extrabold text-xs tracking-wider uppercase rounded-xl shadow-lg glow-purple flex items-center justify-center gap-2 hover:scale-102 transition-transform"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order Instantly</span>
                </button>

                {/* Spin Again */}
                <button
                  onClick={triggerChaosRoll}
                  className="py-3 border border-dark-border hover:bg-dark-surface text-gray-300 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-neon-blue" />
                  <span>Spin Again</span>
                </button>
              </div>
            </div>
          ) : (
            /* No match fallback */
            <div className="bg-dark-card border border-dark-border rounded-3xl p-6 shadow-xl max-w-sm w-full text-center flex flex-col items-center gap-4">
              <AlertCircle className="w-12 h-12 text-red-500 animate-bounce" />
              <h3 className="text-lg font-bold">No Dishes Match Filters!</h3>
              <p className="text-xs text-gray-400">
                There are no dishes under ₹{budget} that match your '{diet}' diet toggle. Raise your budget or change dietary toggles!
              </p>
              <button
                onClick={() => {
                  setBudget(300);
                  setDiet('all');
                  setHasWinner(false);
                }}
                className="mt-2 px-6 py-2.5 bg-dark-surface border border-dark-border hover:border-neon-blue rounded-xl text-xs font-bold transition-all text-gray-300"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
