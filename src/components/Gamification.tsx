'use client';

import React, { useState } from 'react';
import { useStore, Challenge } from '../store/useStore';
import { Award, Flame, Check, HelpCircle, Gift, Trophy, Star } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';
import confetti from 'canvas-confetti';

export default function Gamification() {
  const {
    userXP,
    userStreak,
    userRank,
    userBadges,
    challenges,
    spinAvailable,
    lastSpinReward,
    addXP,
    completeChallenge,
    setSpinAvailable,
    setLastSpinReward
  } = useStore();

  const [isSpinning, setIsSpinning] = useState(false);
  const wheelControls = useAnimation();

  // Wheel slices
  const slices = [
    { label: '50% OFF', value: '50% off coupon code: GRUB50' },
    { label: '+100 XP', value: '100 XP bonus added!' },
    { label: 'FREE WAFFLE', value: 'Free Waffle code: WAFFLELOVE' },
    { label: 'SPICE HERO', value: 'Exclusive "Spice Hero" Badge unlocked!' },
    { label: '+250 XP', value: '250 XP massive bonus added!' },
    { label: 'TRY AGAIN', value: 'Unlucky! Try again next order.' }
  ];

  // XP Progress Calculation
  const nextMilestone = userXP >= 1500 ? 5000 : userXP >= 800 ? 1500 : userXP >= 400 ? 800 : 400;
  const prevMilestone = userXP >= 1500 ? 1500 : userXP >= 800 ? 800 : userXP >= 400 ? 400 : 0;
  const xpPercent = Math.max(0, Math.min(100, ((userXP - prevMilestone) / (nextMilestone - prevMilestone)) * 100));

  // Trigger spin the wheel
  const handleSpin = async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setLastSpinReward(null);

    // Pick a random prize slice (0 to 5)
    const prizeIdx = Math.floor(Math.random() * slices.length);
    const selectedSlice = slices[prizeIdx];

    // Compute rotation angle (5 full spins + slice offset)
    const anglePerSlice = 360 / slices.length;
    // Align wheel so marker points to correct slice (default points to top)
    const targetAngle = 360 * 6 - (prizeIdx * anglePerSlice) - (anglePerSlice / 2);

    await wheelControls.start({
      rotate: targetAngle,
      transition: { duration: 4, ease: [0.15, 0.85, 0.35, 1] }
    });

    setIsSpinning(false);
    setLastSpinReward(selectedSlice.label);
    setSpinAvailable(false);

    // Distribute actual prize actions
    if (selectedSlice.label.includes('XP')) {
      const amt = selectedSlice.label.includes('250') ? 250 : 100;
      addXP(amt);
    } else if (selectedSlice.label === 'SPICE HERO') {
      if (!userBadges.includes('Spice Hero')) {
        useStore.setState({ userBadges: [...userBadges, 'Spice Hero'] });
      }
    }

    // Explode confetti on prize win
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.75 }
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto h-full bg-dark-bg text-white pb-16 px-4 flex flex-col justify-start">
      
      {/* Header */}
      <div className="py-4 border-b border-dark-border/50 shrink-0">
        <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
          <Trophy className="w-5 h-5 text-brand-pink" />
          Tribe Dashboard
        </h2>
        <p className="text-[10px] text-gray-400">Level up your rank. Win rewards.</p>
      </div>

      <div className="flex-grow overflow-y-auto no-scrollbar grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        
        {/* Profile Card & XP stats */}
        <div className="bg-dark-card border border-dark-border rounded-3xl p-5 shadow-lg relative overflow-hidden flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-tr from-brand-purple via-brand-pink to-brand-orange p-0.5 rounded-full flex items-center justify-center">
                <span className="w-full h-full bg-dark-card rounded-full flex items-center justify-center text-2xl border-2 border-dark-card select-none">
                  😎
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold tracking-wide">Nandita</h3>
                <span className="text-[10px] px-2 py-0.5 bg-brand-pink/10 border border-brand-pink/30 text-brand-pink rounded-full font-bold uppercase tracking-wider mt-1 inline-block">
                  ⚔️ {userRank}
                </span>
              </div>
            </div>

            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-orange/10 border border-brand-orange/30 text-brand-orange rounded-2xl shadow">
              <Flame className="w-5 h-5 fill-brand-orange" />
              <div className="text-left leading-none">
                <span className="text-sm font-black block">{userStreak} Days</span>
                <span className="text-[8px] font-bold uppercase tracking-wider block">Ordering Streak</span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="flex flex-col gap-1.5 mt-2 border-t border-dark-border/40 pt-4">
            <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
              <span>XP Level progress</span>
              <span>{userXP} / {nextMilestone} XP</span>
            </div>
            <div className="h-3 bg-dark-surface border border-dark-border rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-brand-purple to-brand-pink rounded-full transition-all duration-500 shadow-md shadow-brand-pink/10"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <span className="text-[9px] text-gray-500 text-right mt-0.5">
              {nextMilestone - userXP} XP left to next Rank
            </span>
          </div>
        </div>

        {/* Badges strip section */}
        <div>
          <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 px-1 mb-2">
            My Unlocked Badges ({userBadges.length})
          </h4>
          <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
            {userBadges.map((badge, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 px-3 py-2 bg-dark-card border border-dark-border/80 rounded-2xl shrink-0 shadow-md text-xs font-semibold"
              >
                <Award className="w-4 h-4 text-brand-orange" />
                <span className="text-gray-300">{badge}</span>
              </div>
            ))}
            {userBadges.length === 0 && (
              <span className="text-xs text-gray-500 italic">No badges unlocked yet. Complete challenges!</span>
            )}
          </div>
        </div>

        {/* Spin-The-Wheel widget */}
        <div className="bg-dark-card border border-dark-border rounded-3xl p-5 shadow-lg flex flex-col items-center text-center relative overflow-hidden">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-1 border-b border-dark-border/30 w-full pb-3 flex items-center justify-center gap-1.5">
            <Gift className="w-4 h-4 text-brand-pink" />
            Post-Checkout Reward Wheel
          </h3>

          {spinAvailable || isSpinning ? (
            /* Active Spinning wheel component */
            <div className="my-6 flex flex-col items-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                
                {/* Pointer marker */}
                <div className="absolute -top-1.5 z-20 w-4 h-5 bg-brand-pink shadow shadow-black/50 border border-white/20 rounded-b-md" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />

                {/* Rotating Wheel body */}
                <motion.div
                  animate={wheelControls}
                  className="w-full h-full rounded-full border-4 border-dark-border bg-dark-surface shadow-2xl relative flex items-center justify-center overflow-hidden rotate-0 select-none"
                >
                  {/* Wheel segments divider lines mock */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                    <line x1="50" y1="0" x2="50" y2="100" stroke="#2c273d" strokeWidth="1" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="#2c273d" strokeWidth="1" />
                    <line x1="15" y1="15" x2="85" y2="85" stroke="#2c273d" strokeWidth="1" />
                  </svg>
                  
                  {/* Slice labels */}
                  {slices.map((slice, i) => {
                    const angle = i * (360 / slices.length);
                    return (
                      <div
                        key={i}
                        className="absolute text-[8px] font-black tracking-tighter text-gray-400 w-16 text-center select-none"
                        style={{
                          transform: `rotate(${angle}deg) translateY(-54px)`,
                          transformOrigin: 'center'
                        }}
                      >
                        {slice.label}
                      </div>
                    );
                  })}

                  {/* Center pin peg */}
                  <div className="w-6 h-6 rounded-full bg-brand-pink border-2 border-white shadow-md z-10 flex items-center justify-center text-[10px]">
                    ⭐
                  </div>
                </motion.div>

              </div>

              <button
                onClick={handleSpin}
                disabled={isSpinning}
                className="px-6 py-2 bg-gradient-to-r from-brand-purple to-brand-pink text-white font-extrabold text-[10px] tracking-wider uppercase rounded-xl shadow-lg glow-pink disabled:opacity-50 hover:scale-103 active:scale-97 transition-all mt-4"
              >
                {isSpinning ? 'SPINNING...' : 'TAP TO SPIN!'}
              </button>
            </div>
          ) : (
            /* Not available message */
            <div className="py-6 flex flex-col items-center">
              {lastSpinReward ? (
                <div className="bg-brand-pink/10 border border-brand-pink/30 p-4 rounded-2xl max-w-xs mx-auto mb-4">
                  <span className="text-2xl mb-1 block">🎉</span>
                  <h4 className="text-xs font-bold text-brand-pink uppercase tracking-widest">You Won!</h4>
                  <p className="text-sm font-semibold text-white mt-1">{lastSpinReward}</p>
                </div>
              ) : (
                <Gift className="w-12 h-12 text-gray-600 mb-3" />
              )}
              <p className="text-xs text-gray-400 max-w-[240px]">
                {lastSpinReward 
                  ? "Claimed! Place another order to unlock another spin reward."
                  : "No spin available! Lock in an order to unlock an interactive spin reward."}
              </p>
              
              {!lastSpinReward && (
                <button
                  onClick={() => setSpinAvailable(true)}
                  className="mt-4 px-4 py-2 border border-dark-border hover:border-brand-pink rounded-xl text-[10px] font-extrabold uppercase tracking-widest text-gray-400 hover:text-white transition-all cursor-pointer"
                >
                  Simulate Spin Key
                </button>
              )}
            </div>
          )}
        </div>

        {/* Challenges list */}
        <div className="flex flex-col gap-3">
          <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 px-1">
            Active Challenges ({challenges.filter(c => !c.completed).length} active)
          </h4>
          <div className="flex flex-col gap-3">
            {challenges.map((c) => (
              <div
                key={c.id}
                className={`p-4 bg-dark-card border rounded-2xl shadow-md transition-all ${
                  c.completed 
                    ? 'border-green-500/30 bg-green-500/5' 
                    : 'border-dark-border/80'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h5 className="text-xs font-bold text-gray-200 tracking-wide">{c.text}</h5>
                    <span className="text-[9px] text-brand-pink font-bold mt-1 block uppercase tracking-wider">
                      +{c.rewardXP} XP
                    </span>
                  </div>

                  {/* Status checklist badge */}
                  {c.completed ? (
                    <span className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0 shadow">
                      <Check className="w-4 h-4 stroke-[3px]" />
                    </span>
                  ) : c.progress === c.target ? (
                    <button
                      onClick={() => completeChallenge(c.id)}
                      className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-[10px] font-black uppercase tracking-wider rounded-lg shadow-md animate-pulse cursor-pointer transition-colors"
                    >
                      Claim
                    </button>
                  ) : (
                    <span className="text-xs font-black text-gray-500 shrink-0">
                      {c.progress} / {c.target}
                    </span>
                  )}
                </div>

                {/* Progress bar sliders */}
                {!c.completed && (
                  <div className="h-1.5 bg-dark-surface border border-dark-border/40 rounded-full mt-3 overflow-hidden">
                    <div
                      className="h-full bg-brand-pink rounded-full transition-all duration-300"
                      style={{ width: `${(c.progress / c.target) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
