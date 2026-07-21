'use client';

import React, { useState } from 'react';
import { useStore, SquadCartItem } from '../store/useStore';
import { Users, Copy, Check, ArrowRight, Trash2, Plus, Minus, ThumbsUp, ThumbsDown, CreditCard, DollarSign } from 'lucide-react';

export default function SquadMode() {
  const {
    inSquad,
    roomCode,
    squadMembers,
    squadCart,
    startSquadSession,
    joinSquadSession,
    leaveSquadSession,
    voteSquadItem,
    placeOrder
  } = useStore();

  const [inputCode, setInputCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [splitMethod, setSplitMethod] = useState<'equal' | 'itemized'>('equal');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  // Copy code to clipboard
  const handleCopyCode = () => {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Submit Room Join
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode) return;
    joinSquadSession(inputCode);
  };

  // Calculations
  const totalPrice = squadCart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const totalItemCount = squadCart.reduce((sum, item) => sum + item.quantity, 0);

  // Split Breakdown calculation
  const splitBreakdown = React.useMemo(() => {
    if (!inSquad) return [];
    const membersCount = squadMembers.length;
    if (membersCount === 0) return [];

    if (splitMethod === 'equal') {
      const share = Math.round(totalPrice / membersCount);
      return squadMembers.map((member) => ({
        id: member.id,
        name: member.name,
        avatar: member.avatar,
        owes: share,
        items: []
      }));
    } else {
      // Itemized split
      // Map member ID to sum of prices of dishes added by them
      const itemsMap: { [memberId: string]: { owes: number; list: string[] } } = {};
      
      // Initialize members
      squadMembers.forEach((m) => {
        itemsMap[m.id] = { owes: 0, list: [] };
      });

      squadCart.forEach((item) => {
        const addedBy = item.addedBy;
        const price = item.dish.price * item.quantity;
        
        if (itemsMap[addedBy]) {
          itemsMap[addedBy].owes += price;
          itemsMap[addedBy].list.push(`${item.dish.name} (x${item.quantity})`);
        } else {
          // If member is not mapped (e.g. host), add to host
          const hostId = squadMembers[0]?.id || 'user_host';
          if (itemsMap[hostId]) {
            itemsMap[hostId].owes += price;
            itemsMap[hostId].list.push(`${item.dish.name} (x${item.quantity})`);
          }
        }
      });

      return squadMembers.map((member) => {
        const data = itemsMap[member.id] || { owes: 0, list: [] };
        return {
          id: member.id,
          name: member.name,
          avatar: member.avatar,
          owes: data.owes,
          items: data.list
        };
      });
    }
  }, [inSquad, squadMembers, squadCart, splitMethod, totalPrice]);

  return (
    <div className="w-full max-w-6xl mx-auto h-full bg-dark-bg text-white pb-16 px-4 flex flex-col justify-start">
      
      {/* Title Header */}
      <div className="py-4 border-b border-dark-border/50 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-purple" />
            Squad Mode
          </h2>
          <p className="text-[10px] text-gray-400">Order together. Auto bill-split.</p>
        </div>

        {inSquad && (
          <button
            onClick={leaveSquadSession}
            className="px-3 py-1 border border-red-500/30 hover:bg-red-500/10 text-red-500 rounded-lg text-xs font-semibold"
          >
            Leave
          </button>
        )}
      </div>

      {!inSquad ? (
        /* Join/Start Room Form screen */
        <div className="flex-grow flex flex-col justify-center py-6 text-center">
          <div className="w-20 h-20 bg-brand-purple/10 text-brand-purple rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border border-brand-purple/20 animate-pulse">
            <Users className="w-10 h-10" />
          </div>

          <h3 className="text-lg font-bold tracking-wide">Start ordering with friends</h3>
          <p className="text-xs text-gray-400 mt-2 max-w-xs mx-auto">
            Create a squad room code, invite your friends, add items, vote on dishes, and pay only for your share.
          </p>

          <div className="mt-8 flex flex-col gap-4 max-w-sm mx-auto w-full">
            {/* Start Squad button */}
            <button
              onClick={startSquadSession}
              className="py-3.5 bg-gradient-to-r from-brand-purple to-brand-pink text-sm font-extrabold uppercase tracking-wider rounded-2xl shadow-xl hover:scale-102 transition-transform glow-purple"
            >
              Start Squad Session
            </button>

            {/* OR separator */}
            <div className="flex items-center gap-3 py-2">
              <div className="h-[1px] bg-dark-border flex-grow" />
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">or Join existing</span>
              <div className="h-[1px] bg-dark-border flex-grow" />
            </div>

            {/* Join Form input */}
            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter room code (e.g. SQUAD-1234)"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                className="flex-grow bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-purple uppercase placeholder-gray-500 text-center font-bold tracking-widest"
              />
              <button
                type="submit"
                className="px-5 bg-dark-surface border border-dark-border hover:border-brand-purple rounded-xl flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-5 h-5 text-brand-purple" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Active Squad Panel */
        <div className="flex-grow overflow-y-auto no-scrollbar flex flex-col justify-between mt-4">
          <div>
            {/* Squad Code Banner info */}
            <div className="p-4 bg-dark-card border border-dark-border/80 rounded-2xl flex justify-between items-center relative overflow-hidden">
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Squad Code</span>
                <h3 className="text-lg font-black tracking-widest text-brand-purple mt-0.5">{roomCode}</h3>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-dark-surface border border-dark-border/60 hover:bg-dark-border text-xs rounded-xl transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
              
              {/* Background gradient accents */}
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-brand-purple/10 to-transparent pointer-events-none" />
            </div>

            {/* Active Members Horizontal bar */}
            <div className="mt-4 flex flex-col gap-2">
              <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 px-1">
                Active Tribe Members ({squadMembers.length})
              </h4>
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
                {squadMembers.map((member) => (
                  <div key={member.id} className="flex flex-col items-center flex-shrink-0">
                    <div className="relative">
                      {/* Avatar circle */}
                      <span className={`w-11 h-11 rounded-full flex items-center justify-center text-lg border border-white/10 ${member.color}`}>
                        {member.avatar}
                      </span>
                      {/* Status indicator badge */}
                      {member.status === 'typing' ? (
                        <span className="absolute bottom-0 right-0 px-1.5 py-0.2 bg-brand-pink text-[7px] text-white rounded-full font-bold animate-pulse uppercase tracking-wider border border-dark-bg">
                          writing
                        </span>
                      ) : (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-dark-bg" />
                      )}
                    </div>
                    <span className="text-[10px] mt-1 text-gray-300 font-medium truncate max-w-[50px]">
                      {member.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Collaborative shared Cart items list */}
            <div className="mt-6">
              <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 px-1 mb-2">
                Shared Collaborative Cart ({totalItemCount} items)
              </h4>
              
              {squadCart.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {squadCart.map((item) => {
                    const likeCount = Object.values(item.votes).filter((v) => v === 'like').length;
                    const dislikeCount = Object.values(item.votes).filter((v) => v === 'dislike').length;
                    
                    const myVote = item.votes['user_host'];

                    return (
                      <div
                        key={item.id}
                        className="p-3 bg-dark-card border border-dark-border/80 rounded-2xl flex justify-between items-center relative overflow-hidden"
                      >
                        <div className="flex gap-3 min-w-0 flex-grow">
                          {/* Dish image thumb */}
                          <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden shrink-0">
                            <img src={item.dish.image} alt={item.dish.name} className="w-full h-full object-cover" />
                          </div>
                          
                          {/* Details metadata */}
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold truncate pr-1 text-gray-100">{item.dish.name}</h5>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-brand-orange font-bold">₹{item.dish.price}</span>
                              <span className="text-[10px] text-gray-500 font-medium">Qty: {item.quantity}</span>
                            </div>
                            <p className="text-[9px] text-brand-purple font-semibold mt-0.5">
                              👤 Added by {item.addedByName}
                            </p>
                          </div>
                        </div>

                        {/* Voting Reactions buttons */}
                        <div className="flex items-center gap-1.5 pl-2 shrink-0">
                          <button
                            onClick={() => voteSquadItem(item.id, 'user_host', 'like')}
                            className={`px-2 py-1 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                              myVote === 'like'
                                ? 'bg-green-500/20 border-green-500 text-green-400'
                                : 'bg-dark-surface border-dark-border text-gray-400 hover:text-gray-200'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span className="font-extrabold">{likeCount}</span>
                          </button>
                          
                          <button
                            onClick={() => voteSquadItem(item.id, 'user_host', 'dislike')}
                            className={`px-2 py-1 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                              myVote === 'dislike'
                                ? 'bg-red-500/20 border-red-500 text-red-400'
                                : 'bg-dark-surface border-dark-border text-gray-400 hover:text-gray-200'
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            <span className="font-extrabold">{dislikeCount}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center bg-dark-card border border-dark-border/40 rounded-2xl text-gray-500">
                  <p className="text-xs">The shared cart is empty!</p>
                  <p className="text-[10px] mt-1 text-gray-600">Go to "Swipe" or "Search" to add items here.</p>
                </div>
              )}
            </div>
          </div>

          {/* Bill Splitter & Checkout footer Panel */}
          {squadCart.length > 0 && (
            <div className="mt-8 pt-4 border-t border-dark-border/50 shrink-0">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cart Total</span>
                <span className="text-xl font-black text-white">₹{totalPrice}</span>
              </div>

              {/* Split Toggle selector */}
              <div className="flex bg-dark-card p-1 rounded-xl border border-dark-border mb-4">
                <button
                  onClick={() => setSplitMethod('equal')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    splitMethod === 'equal'
                      ? 'bg-dark-surface text-brand-purple border border-dark-border shadow'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Split Equally
                </button>
                <button
                  onClick={() => setSplitMethod('itemized')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    splitMethod === 'itemized'
                      ? 'bg-dark-surface text-brand-purple border border-dark-border shadow'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  Split by Items
                </button>
              </div>

              {/* Share list details */}
              <div className="bg-dark-card border border-dark-border/60 rounded-xl p-3 flex flex-col gap-2 max-h-[140px] overflow-y-auto no-scrollbar">
                {splitBreakdown.map((member) => (
                  <div key={member.id} className="flex items-center justify-between py-1 border-b border-dark-border/30 last:border-0 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{member.avatar}</span>
                      <span className="font-semibold text-gray-200">{member.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-brand-orange">₹{member.owes}</span>
                      {splitMethod === 'itemized' && member.items.length > 0 && (
                        <p className="text-[8px] text-gray-500 truncate max-w-[120px]">
                          {member.items.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pay Split Trigger Checkout CTA */}
              <button
                onClick={() => setShowCheckoutModal(true)}
                className="w-full mt-4 py-3.5 bg-gradient-to-r from-brand-purple to-brand-pink text-xs font-extrabold uppercase tracking-wider rounded-2xl shadow-xl hover:scale-102 transition-transform glow-purple flex items-center justify-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Split Bill & Place Order</span>
              </button>
            </div>
          )}

        </div>
      )}

      {/* Checkout Split Modal Overlay with UPI Code / QR */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
          <div className="w-full max-w-sm bg-dark-card border border-dark-border rounded-3xl p-6 text-center relative shadow-2xl">
            <h3 className="text-lg font-bold flex items-center justify-center gap-2">
              <DollarSign className="w-5 h-5 text-brand-orange" />
              UPI Split Checkout
            </h3>
            <p className="text-xs text-gray-400 mt-1">Scan to split or complete GPay/UPI transactions</p>

            {/* QR Mockup */}
            <div className="my-6 w-44 h-44 bg-white p-3 rounded-2xl mx-auto shadow-inner flex flex-col justify-center items-center relative">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=grubtribe@ybl%26am=99%26tn=GrubTribeOrder"
                alt="Payment QR Code"
                className="w-full h-full object-contain filter"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-brand-purple text-white p-1.5 rounded-lg text-[10px] font-extrabold uppercase shadow-lg">
                  UPI Pay
                </div>
              </div>
            </div>

            {/* UPI Deep Link App Badges */}
            <div className="flex justify-center gap-2 mb-4">
              <span className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl text-[10px] font-extrabold flex items-center gap-1 cursor-pointer hover:bg-blue-500/20 transition-colors">
                💳 GPay
              </span>
              <span className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-xl text-[10px] font-extrabold flex items-center gap-1 cursor-pointer hover:bg-purple-500/20 transition-colors">
                🟣 PhonePe
              </span>
              <span className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-[10px] font-extrabold flex items-center gap-1 cursor-pointer hover:bg-cyan-500/20 transition-colors">
                🔷 Paytm
              </span>
            </div>

            {/* Breakdown summary */}
            <div className="bg-dark-surface border border-dark-border/80 rounded-2xl p-3.5 mb-6 text-left text-xs text-gray-300">
              <div className="flex justify-between font-bold mb-2 pb-1.5 border-b border-dark-border/40">
                <span>Paying Share</span>
                <span className="text-brand-pink">₹{splitBreakdown.find(m => m.id === 'user_host')?.owes || 0}</span>
              </div>
              <div className="flex flex-col gap-1 text-[10px] text-gray-400">
                <p>⚡ Split request sent to Aarav, Priya, and Ishaan via deep link.</p>
                <p>💸 Each member pays their share direct via UPI intent.</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="flex-1 py-3 border border-dark-border hover:bg-dark-surface text-gray-400 hover:text-white rounded-xl text-xs font-bold transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => {
                  setShowCheckoutModal(false);
                  placeOrder(true); // Place squad order
                }}
                className="flex-grow py-3 bg-gradient-to-r from-brand-purple to-brand-pink text-white rounded-xl text-xs font-extrabold uppercase tracking-wider shadow glow-purple"
              >
                Confirm Payment
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
