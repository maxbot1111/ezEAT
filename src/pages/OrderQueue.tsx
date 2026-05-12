import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, ChefHat, Package, Clock, Users } from 'lucide-react';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';

const OrderQueue = () => {
  const { orders, cancelOrder } = useOrder();
  const { user, updateBalance } = useAuth();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    { id: 'placed', label: 'Order Confirmed', icon: Package, color: 'bg-brand-primary-600', glow: 'shadow-brand-primary-500/50' },
    { id: 'preparing', label: 'In Preparation', icon: ChefHat, color: 'bg-brand-secondary-500', glow: 'shadow-brand-secondary-500/50' },
    { id: 'ready', label: 'Ready for Pickup', icon: Check, color: 'bg-brand-accent-500', glow: 'shadow-brand-accent-500/50' },
  ];

  const userActiveOrders = orders.filter(o => o.userId === user?.id && o.status !== 'collected');

  // Live Queue Data
  const preparingTokens = orders.filter(o => o.status === 'preparing' || o.status === 'placed').map(o => o.tokenNumber);
  const readyTokens = orders.filter(o => o.status === 'ready').map(o => o.tokenNumber);

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-slate-900 relative overflow-x-hidden flex flex-col pb-24">
      {/* Header */}
      <header className="px-6 py-6 border-b border-slate-100 bg-white/90 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center text-slate-500 font-medium uppercase tracking-wider text-sm mb-1">
          <Users className="w-4 h-4 mr-2" />
          Live Token Display
        </div>
        <h1 className="text-2xl font-display font-bold text-slate-900">Canteen Queue</h1>
      </header>

      <div className="px-6 py-6 space-y-8">
        {/* Public Queue Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-prism">
            <h3 className="text-brand-secondary-600 font-black mb-3 flex items-center font-display text-[10px] uppercase tracking-widest">
              <ChefHat className="w-4 h-4 mr-2" />
              Preparing
            </h3>
            <div className="flex flex-wrap gap-2">
              {preparingTokens.length > 0 ? (
                preparingTokens.map((token, i) => (
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} key={`prep-${token}-${i}`}
                    className="bg-brand-secondary-50 text-brand-secondary-700 px-3 py-1.5 rounded-xl text-sm font-black border border-brand-secondary-100"
                  >
                    #{token}
                  </motion.div>
                ))
              ) : (
                <span className="text-slate-300 text-xs font-bold uppercase tracking-widest">Clear</span>
              )}
            </div>
          </div>
          <div className="bg-brand-primary-950 rounded-[2rem] p-5 border border-brand-primary-800 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary-600/20 blur-2xl rounded-full -mr-4 -mt-4"></div>
            <h3 className="text-brand-primary-300 font-black mb-3 flex items-center font-display text-[10px] uppercase tracking-widest relative z-10">
              <Check className="w-4 h-4 mr-2" />
              Collect
            </h3>
            <div className="flex flex-wrap gap-2 relative z-10">
              {readyTokens.length > 0 ? (
                readyTokens.map((token, i) => (
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} key={`ready-${token}-${i}`}
                    className="bg-brand-secondary-500 text-brand-primary-950 px-3 py-1.5 rounded-xl text-sm font-black shadow-prism-mint animate-pulse"
                  >
                    #{token}
                  </motion.div>
                ))
              ) : (
                <span className="text-brand-primary-700 text-xs font-bold uppercase tracking-widest">Waiting</span>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        {userActiveOrders.length > 0 && (
          <div className="flex items-center text-slate-400 text-sm font-medium uppercase tracking-widest my-4">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="px-4 font-display font-bold text-slate-500">Your Trackers</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>
        )}

        {/* User's Active Order Trackers */}
        {userActiveOrders.length > 0 ? (
          <div className="space-y-6">
            {userActiveOrders.map(activeOrder => {
              const currentStepIndex = steps.findIndex(s => s.id === activeOrder.status);
              const activeStepIndex = currentStepIndex === -1 && activeOrder.status === 'collected' ? 3 : currentStepIndex;

              return (
                <div key={activeOrder.id} className="bg-white rounded-[2rem] p-6 shadow-premium border border-slate-100 relative">
                  <div className="mb-8 flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-display font-bold text-slate-900">Token {activeOrder.tokenNumber}</h2>
                      {activeOrder.status === 'placed' && (now - new Date(activeOrder.timestamp).getTime() < 120000) && (
                        <button 
                          onClick={() => {
                            if (confirm("Are you sure you want to cancel this order?")) {
                              cancelOrder(activeOrder.id);
                              if (activeOrder.paymentMethod === 'campus' || activeOrder.paymentMethod === 'payroll') {
                                updateBalance(Number(activeOrder.totalAmount));
                                alert(`Order cancelled! ₹${activeOrder.totalAmount} has been refunded to your wallet.`);
                              } else {
                                alert('Order cancelled successfully.');
                              }
                            }
                          }}
                          className="mt-2 px-3 py-1 bg-red-50 text-red-500 border border-red-100 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors shadow-sm"
                        >
                          Cancel Order ({Math.ceil((120000 - (now - new Date(activeOrder.timestamp).getTime())) / 1000)}s left)
                        </button>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-sm ${activeOrder.priorityLane ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                      {activeOrder.priorityLane ? 'Priority' : 'Standard'}
                    </span>
                  </div>

                  <div className="relative pl-6">
                    {/* The Beam Background */}
                    <div className="absolute left-0 top-2 bottom-6 w-1 bg-slate-100 rounded-full overflow-hidden">
                      {/* Active Beam Fill */}
                      <motion.div 
                        initial={{ height: '0%' }}
                        animate={{ height: activeStepIndex >= 2 ? '100%' : activeStepIndex === 1 ? '50%' : '10%' }}
                        transition={{ duration: 1, ease: 'easeInOut' }}
                        className={`w-full ${steps[Math.min(activeStepIndex, 2)].color} shadow-sm`}
                      />
                    </div>

                    <div className="space-y-10">
                      {steps.map((step, index) => {
                        const isActive = index === activeStepIndex;
                        const isCompleted = index < activeStepIndex;
                        
                        return (
                          <div key={step.id} className="flex items-center relative">
                            {/* Node */}
                            <motion.div 
                              initial={{ scale: 0.8, opacity: 0.5 }}
                              animate={{ 
                                scale: isActive || isCompleted ? 1 : 0.8,
                                opacity: isActive || isCompleted ? 1 : 0.5
                              }}
                              className={`w-10 h-10 -ml-11 rounded-[1rem] flex items-center justify-center relative z-10 transition-colors duration-500 ${
                                isActive ? `${step.color} shadow-md ${step.glow} animate-pulse` : 
                                isCompleted ? step.color : 'bg-white border-2 border-slate-200 shadow-sm'
                              }`}
                            >
                              <step.icon className={`w-5 h-5 ${isActive || isCompleted ? 'text-white' : 'text-slate-400'}`} />
                            </motion.div>

                            {/* Content */}
                            <div className="ml-6 flex-1">
                              <motion.h3 
                                animate={{ opacity: isActive || isCompleted ? 1 : 0.4 }}
                                className={`text-lg font-display font-bold ${isActive ? 'text-slate-900' : 'text-slate-400'}`}
                              >
                                {step.label}
                              </motion.h3>
                              
                              {isActive && step.id === 'placed' && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="mt-1 text-slate-500 text-xs"
                                >
                                  <p>Queue Pos: <span className="font-bold text-slate-900 ml-1">{activeOrder.queuePosition}</span></p>
                                  <p>Wait: <span className="font-bold text-slate-900 ml-1">{activeOrder.estimatedWaitTime} mins</span></p>
                                </motion.div>
                              )}

                              {isActive && step.id === 'preparing' && (
                                <motion.p 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="mt-1 text-brand-secondary-500 text-xs font-black uppercase tracking-widest flex items-center"
                                >
                                  <ChefHat className="w-3 h-3 mr-1.5 animate-bounce" />
                                  Chef is preparing your meal
                                </motion.p>
                              )}
                              
                              {isActive && step.id === 'ready' && (
                                <motion.p 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="mt-1 text-brand-accent-500 text-xs font-black uppercase tracking-widest"
                                >
                                  Collect at Counter {activeOrder.priorityLane ? 'A' : 'B'}
                                </motion.p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
             <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-sm">
              <Clock className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">You don't have any active tokens.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderQueue;
