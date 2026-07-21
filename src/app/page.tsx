'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import Stories from '../components/Stories';
import MoodSwipe from '../components/MoodSwipe';
import SquadMode from '../components/SquadMode';
import Drops from '../components/Drops';
import ChaosMode from '../components/ChaosMode';
import Gamification from '../components/Gamification';
import Tracking from '../components/Tracking';
import Navigation from '../components/Navigation';
import confetti from 'canvas-confetti';
import { 
  ShoppingCart, 
  X, 
  Trash2, 
  CreditCard, 
  Sparkles, 
  Flame, 
  Users, 
  Zap, 
  Dices, 
  User, 
  MapPin,
  CheckCircle,
  Clock,
  ShieldCheck,
  Tag,
  ArrowRight,
  Loader2,
  DollarSign
} from 'lucide-react';

export default function Home() {
  const {
    activeTab,
    setActiveTab,
    cart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    inSquad,
    roomCode,
    currentOrder,
    userXP,
    userRank,
    toastMessage
  } = useStore();

  const [cartOpen, setCartOpen] = useState(false);

  // Professional Checkout Modal states
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'processing' | 'confirmed'>('form');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  const [address, setAddress] = useState('Flat 402, Sunshine Heights, Indiranagar, Bengaluru');
  const [deliveryNote, setDeliveryNote] = useState('');

  // Cart total calculations
  const subtotal = cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const deliveryFee = subtotal > 400 ? 0 : 29;
  const taxes = Math.round(subtotal * 0.05);
  const discountAmount = Math.round((subtotal * appliedDiscount) / 100);
  const finalTotal = Math.max(0, subtotal + deliveryFee + taxes - discountAmount);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Apply Coupon logic
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    if (promoCode.trim().toUpperCase() === 'GRUB50') {
      setAppliedDiscount(50);
    } else if (promoCode.trim().toUpperCase() === 'TRIBE100') {
      setAppliedDiscount(30);
    } else {
      setPromoError('Invalid coupon! Try "GRUB50" for 50% off');
    }
  };

  // Submit Order Checkout
  const handleConfirmOrder = () => {
    setCheckoutStep('processing');

    setTimeout(() => {
      placeOrder(false); // Place solo order
      setCheckoutStep('confirmed');

      // Trigger Confetti Celebration
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#9d4edd', '#ff007f', '#ff7b00', '#4cc9f0']
      });
    }, 2000);
  };

  // Navigation Items for Desktop Header
  const navItems = [
    { id: 'swipe' as const, label: 'Mood Swipe', icon: Flame, color: 'text-brand-pink' },
    { id: 'squad' as const, label: 'Squad Mode', icon: Users, color: 'text-brand-purple' },
    { id: 'drops' as const, label: 'Hype Drops', icon: Zap, color: 'text-brand-orange' },
    { id: 'chaos' as const, label: 'Chaos Roulette', icon: Dices, color: 'text-neon-blue' },
    { id: 'profile' as const, label: 'Tribe Profile', icon: User, color: 'text-indigo-400' },
  ];

  // Active Tab renderer
  const renderTabContent = () => {
    switch (activeTab) {
      case 'swipe':
        return (
          <div className="flex flex-col w-full">
            <Stories />
            <div className="w-full mt-4">
              <MoodSwipe />
            </div>
          </div>
        );
      case 'squad':
        return <SquadMode />;
      case 'drops':
        return <Drops />;
      case 'chaos':
        return <ChaosMode />;
      case 'profile':
        return <Gamification />;
      case 'tracking':
        return <Tracking />;
      default:
        return <MoodSwipe />;
    }
  };

  return (
    <main className="w-full min-h-screen bg-dark-bg text-white flex flex-col font-sans antialiased selection:bg-brand-pink selection:text-white">
      
      {/* Global Toast Notification Popup Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 px-5 py-3 bg-gradient-to-r from-brand-purple to-brand-pink text-white font-extrabold text-xs tracking-wider rounded-2xl shadow-2xl border border-white/20 animate-bounce flex items-center gap-2 glow-pink">
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Laptop / Desktop Top Sticky Navigation Header */}
      <header className="sticky top-0 z-40 w-full bg-dark-card/90 backdrop-blur-xl border-b border-dark-border/80 px-4 md:px-8 py-3 shadow-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Tagline */}
          <div 
            onClick={() => setActiveTab('swipe')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-purple via-brand-pink to-brand-orange flex items-center justify-center text-base font-black text-white shadow-lg shadow-brand-pink/20 group-hover:scale-105 transition-transform">
              GT
            </span>
            <div>
              <h1 className="text-lg md:text-xl font-black tracking-wider bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent flex items-center gap-1.5">
                GrubTribe
                <Flame className="w-5 h-5 text-brand-pink fill-brand-pink animate-pulse" />
              </h1>
              <p className="text-[9px] text-brand-pink font-extrabold tracking-widest uppercase">
                Order Different. Eat Different.
              </p>
            </div>
          </div>

          {/* Desktop Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-dark-surface/80 p-1.5 rounded-2xl border border-dark-border/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-purple to-brand-pink text-white shadow-md glow-pink'
                      : 'text-gray-400 hover:text-white hover:bg-dark-card'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.color}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Live Tracking link button if active order exists */}
            {currentOrder && (
              <button
                onClick={() => setActiveTab('tracking')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all animate-pulse cursor-pointer ${
                  activeTab === 'tracking'
                    ? 'bg-brand-pink text-white shadow glow-pink'
                    : 'bg-brand-purple/20 border border-brand-purple/40 text-brand-purple hover:bg-brand-purple/30'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>Live Order</span>
              </button>
            )}
          </nav>

          {/* Right Header Status Badges & Cart */}
          <div className="flex items-center gap-3">
            
            {/* Active Squad Room Badge */}
            {inSquad && roomCode && (
              <button
                onClick={() => setActiveTab('squad')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-brand-purple/10 border border-brand-purple/40 text-brand-purple rounded-xl text-xs font-black uppercase tracking-wider animate-pulse hover:bg-brand-purple/20 transition-all cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Squad: {roomCode}</span>
              </button>
            )}

            {/* User Rank / XP Pill */}
            <div 
              onClick={() => setActiveTab('profile')}
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-dark-surface border border-dark-border/80 rounded-xl text-xs font-bold text-gray-300 cursor-pointer hover:border-brand-purple transition-all"
            >
              <span className="text-sm">😎</span>
              <div>
                <span className="text-[9px] text-brand-pink font-extrabold block leading-none">{userRank}</span>
                <span className="text-[10px] text-gray-400">{userXP} XP</span>
              </div>
            </div>

            {/* Cart Button */}
            <button
              onClick={() => setCartOpen(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-purple to-brand-pink text-white font-extrabold text-xs flex items-center gap-2 hover:scale-103 transition-transform shadow-lg glow-purple cursor-pointer relative"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartItemCount > 0 && (
                <span className="px-2 py-0.5 bg-white text-brand-pink rounded-full text-[10px] font-black shadow-md">
                  {cartItemCount}
                </span>
              )}
            </button>

          </div>

        </div>
      </header>

      {/* Main Laptop View Content Container */}
      <div className="w-full flex-grow max-w-7xl mx-auto px-4 md:px-8 py-6 relative">
        {renderTabContent()}
      </div>

      {/* Mobile Floating Bottom Navigation bar (Only visible on small screens) */}
      <div className="md:hidden">
        <Navigation />
      </div>

      {/* Global Desktop Cart Slide-over Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-end transition-opacity">
          <div className="flex-grow" onClick={() => setCartOpen(false)} />
          
          <div className="w-full max-w-md bg-dark-card border-l border-dark-border/80 h-full p-6 flex flex-col justify-between relative shadow-2xl animate-fade-in">
            
            {/* Cart Drawer Header */}
            <div className="flex justify-between items-center border-b border-dark-border/50 pb-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-brand-pink" />
                <h3 className="text-base font-bold text-white">Your Cart ({cartItemCount} items)</h3>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-xl bg-dark-surface border border-dark-border text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-grow overflow-y-auto no-scrollbar py-4 flex flex-col gap-4">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.dish.id}
                    className="p-3.5 bg-dark-surface border border-dark-border/80 rounded-2xl flex justify-between items-center shadow-md"
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-zinc-800 overflow-hidden shrink-0">
                        <img src={item.dish.image} alt={item.dish.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-gray-100 truncate">{item.dish.name}</h5>
                        <span className="text-xs text-brand-orange font-bold mt-1 block">₹{item.dish.price}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center bg-dark-card border border-dark-border rounded-lg p-0.5">
                        <button
                          onClick={() => updateCartQuantity(item.dish.id, item.quantity - 1)}
                          className="p-1 hover:bg-dark-surface text-gray-400 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-black text-white">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.dish.id, item.quantity + 1)}
                          className="p-1 hover:bg-dark-surface text-gray-400 hover:text-white rounded transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-brand-orange" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.dish.id)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors border border-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-20 text-center text-gray-500 flex flex-col items-center gap-3">
                  <span className="text-5xl">🛒</span>
                  <p className="text-xs font-medium">Your personal cart is empty!</p>
                </div>
              )}
            </div>

            {/* Cart Footer Checkout */}
            {cart.length > 0 && (
              <div className="pt-4 border-t border-dark-border/50">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Subtotal</span>
                  <span className="text-xl font-black text-brand-orange">₹{subtotal}</span>
                </div>

                <button
                  onClick={() => {
                    setCartOpen(false);
                    setCheckoutStep('form');
                    setCheckoutModalOpen(true);
                  }}
                  className="w-full py-4 bg-gradient-to-r from-brand-purple to-brand-pink text-white text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-xl hover:scale-102 transition-transform glow-purple flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Payment Checkout</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Professional Full-Screen Checkout & Order Confirmation Modal */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-dark-card border border-dark-border rounded-3xl p-6 md:p-8 relative shadow-2xl flex flex-col gap-6 glow-purple my-auto">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-dark-border/50 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-brand-pink" />
                <h3 className="text-lg font-bold">
                  {checkoutStep === 'confirmed' ? 'Order Confirmed!' : 'GrubTribe Checkout'}
                </h3>
              </div>
              {checkoutStep !== 'processing' && (
                <button
                  onClick={() => setCheckoutModalOpen(false)}
                  className="p-2 rounded-xl bg-dark-surface border border-dark-border text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {checkoutStep === 'form' && (
              <div className="flex flex-col gap-6">
                
                {/* 1. Delivery Address */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-brand-purple" />
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-4 py-3 text-xs font-semibold text-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                {/* 2. Promo Code Coupon */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-brand-orange" />
                    Promo Code / Coupon
                  </label>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Try code GRUB50 for 50% off!"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-grow bg-dark-surface border border-dark-border rounded-xl px-4 py-2.5 text-xs uppercase font-bold text-white placeholder-gray-500 focus:outline-none focus:border-brand-orange"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-brand-orange hover:bg-brand-pink text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                  {appliedDiscount > 0 && (
                    <span className="text-xs text-green-400 font-bold flex items-center gap-1">
                      ✨ {appliedDiscount}% Discount Applied!
                    </span>
                  )}
                  {promoError && (
                    <span className="text-xs text-red-400 font-bold">
                      {promoError}
                    </span>
                  )}
                </div>

                {/* 3. Payment Method Options */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-neon-blue" />
                    Select Payment Method
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-3.5 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all cursor-pointer ${
                        paymentMethod === 'upi'
                          ? 'border-brand-pink bg-brand-pink/10 text-white glow-pink'
                          : 'border-dark-border bg-dark-surface text-gray-400 hover:text-white'
                      }`}
                    >
                      <span className="text-xl">⚡</span>
                      <span className="text-xs font-bold">UPI / GPay / PhonePe</span>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`p-3.5 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'border-brand-pink bg-brand-pink/10 text-white glow-pink'
                          : 'border-dark-border bg-dark-surface text-gray-400 hover:text-white'
                      }`}
                    >
                      <span className="text-xl">💳</span>
                      <span className="text-xs font-bold">Credit / Debit Card</span>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3.5 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-brand-pink bg-brand-pink/10 text-white glow-pink'
                          : 'border-dark-border bg-dark-surface text-gray-400 hover:text-white'
                      }`}
                    >
                      <span className="text-xl">💵</span>
                      <span className="text-xs font-bold">Cash on Delivery</span>
                    </button>
                  </div>
                </div>

                {/* Payment Breakdown */}
                <div className="bg-dark-surface border border-dark-border/80 rounded-2xl p-4 flex flex-col gap-2 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Delivery Fee</span>
                    <span>{deliveryFee === 0 ? <span className="text-green-400 font-bold">FREE</span> : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Taxes & Fees</span>
                    <span>₹{taxes}</span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-green-400 font-bold">
                      <span>Promo Discount ({appliedDiscount}%)</span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-3 border-t border-dark-border text-sm font-black text-white mt-1">
                    <span>To Pay</span>
                    <span className="text-xl text-brand-orange">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Confirm & Place Order CTA */}
                <button
                  onClick={handleConfirmOrder}
                  className="w-full py-4 bg-gradient-to-r from-brand-purple via-brand-pink to-brand-orange text-white text-sm font-extrabold uppercase tracking-wider rounded-2xl shadow-xl hover:scale-102 transition-transform glow-pink flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>Confirm & Pay ₹{finalTotal}</span>
                </button>

              </div>
            )}

            {/* Processing Payment State */}
            {checkoutStep === 'processing' && (
              <div className="py-16 flex flex-col items-center justify-center text-center gap-4">
                <Loader2 className="w-12 h-12 text-brand-pink animate-spin" />
                <h4 className="text-lg font-bold">Processing Razorpay / UPI Payment...</h4>
                <p className="text-xs text-gray-400 max-w-xs">
                  Securing payment intent & dispatching order details to restaurant kitchen.
                </p>
              </div>
            )}

            {/* Order Confirmed State */}
            {checkoutStep === 'confirmed' && (
              <div className="py-8 flex flex-col items-center justify-center text-center gap-6">
                <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center border-2 border-green-500/40 shadow-xl animate-bounce">
                  <CheckCircle className="w-10 h-10" />
                </div>

                <div>
                  <span className="px-3 py-1 bg-brand-pink text-white text-[10px] font-extrabold uppercase tracking-widest rounded-full">
                    🎉 Order Placed Successfully!
                  </span>
                  <h4 className="text-2xl font-black text-white mt-3">Estimated ETA: 25 Mins</h4>
                  <p className="text-xs text-gray-400 mt-1">
                    Order ID: #{currentOrder?.id || 'GT-982142'}
                  </p>
                </div>

                <div className="bg-dark-surface border border-dark-border/80 rounded-2xl p-4 max-w-md w-full text-left text-xs flex flex-col gap-2">
                  <div className="flex justify-between font-bold text-gray-300 border-b border-dark-border/40 pb-2">
                    <span>Delivery Address</span>
                    <span className="text-brand-orange">Home</span>
                  </div>
                  <p className="text-gray-400">{address}</p>
                </div>

                <button
                  onClick={() => {
                    setCheckoutModalOpen(false);
                    setActiveTab('tracking');
                  }}
                  className="w-full max-w-md py-4 bg-gradient-to-r from-brand-purple to-brand-pink text-white text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-xl hover:scale-102 transition-transform glow-purple flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Track Live Delivery Order 🛵</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </main>
  );
}
