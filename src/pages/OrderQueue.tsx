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
    { id: 'placed', label: 'Order Placed', icon: Package, color: 'bg-blue-500', glow: 'shadow-blue-500/50' },
    { id: 'preparing', label: 'Preparing', icon: ChefHat, color: 'bg-amber-500', glow: 'shadow-amber-500/50' },
    { id: 'ready', label: 'Ready for Pickup', icon: Check, color: 'bg-emerald-500', glow: 'shadow-emerald-500/50' },
  ];

  const userActiveOrders = orders.filter(o => o.userId === user?.id && o.status !== 'collected');

  // Live Queue Data
  const preparingTokens = orders.filter(o => o.status === 'preparing' || o.status === 'placed').map(o => o.tokenNumber);
  const readyTokens = orders.filter(o => o.status === 'ready').map(o => o.tokenNumber);

  return (
    <div className="min-h-screen bg-midnight-950 text-white relative overflow-x-hidden flex flex-col pb-24">
      {/* Header */}
      <header className="px-6 py-6 border-b border-midnight-800 bg-midnight-950 sticky top-0 z-20">
        <div className="flex items-center text-midnight-400 font-medium uppercase tracking-wider text-sm mb-1">
          <Users className="w-4 h-4 mr-2" />
          Live Token Display
        </div>
        <h1 className="text-2xl font-bold">Canteen Queue</h1>
      </header>

      <div className="px-6 py-6 space-y-8">
        {/* Public Queue Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-midnight-900 rounded-2xl p-4 border border-midnight-800 shadow-inner">
            <h3 className="text-amber-500 font-bold mb-3 flex items-center">
              <ChefHat className="w-4 h-4 mr-2" />
              Preparing
            </h3>
            <div className="flex flex-wrap gap-2">
              {preparingTokens.length > 0 ? (
                preparingTokens.map((token, i) => (
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} key={`prep-${token}-${i}`}
                    className="bg-midnight-800 text-midnight-200 px-3 py-1.5 rounded-lg text-sm font-bold border border-midnight-700"
                  >
                    {token}
                  </motion.div>
                ))
              ) : (
                <span className="text-midnight-500 text-sm">No orders</span>
              )}
            </div>
          </div>
          <div className="bg-emerald-900/20 rounded-2xl p-4 border border-emerald-900/30 shadow-inner">
            <h3 className="text-emerald-500 font-bold mb-3 flex items-center">
              <Check className="w-4 h-4 mr-2" />
              Please Collect
            </h3>
            <div className="flex flex-wrap gap-2">
              {readyTokens.length > 0 ? (
                readyTokens.map((token, i) => (
                  <motion.div 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} key={`ready-${token}-${i}`}
                    className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow-md shadow-emerald-500/20 animate-pulse"
                  >
                    {token}
                  </motion.div>
                ))
              ) : (
                <span className="text-emerald-900/60 text-sm">No orders</span>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        {userActiveOrders.length > 0 && (
          <div className="flex items-center text-midnight-600 text-sm font-medium uppercase tracking-widest my-4">
            <div className="flex-1 h-px bg-midnight-800"></div>
            <span className="px-4">Your Trackers</span>
            <div className="flex-1 h-px bg-midnight-800"></div>
          </div>
        )}

        {/* User's Active Order Trackers */}
        {userActiveOrders.length > 0 ? (
          <div className="space-y-6">
            {userActiveOrders.map(activeOrder => {
              const currentStepIndex = steps.findIndex(s => s.id === activeOrder.status);
              const activeStepIndex = currentStepIndex === -1 && activeOrder.status === 'collected' ? 3 : currentStepIndex;

              return (
                <div key={activeOrder.id} className="bg-midnight-900 rounded-3xl p-6 border border-midnight-800 relative">
                  <div className="mb-8 flex justify-between items-center">
                    <div>
                      <h2 className="text-xl font-bold">Token No: {activeOrder.tokenNumber}</h2>
                      {activeOrder.status === 'placed' && (now - new Date(activeOrder.timestamp).getTime() < 120000) && (
                        <button 
                          onClick={() => {
                            if (confirm("Are you sure you want to cancel this order?")) {
                              cancelOrder(activeOrder.id);
                              if (activeOrder.paymentMethod === 'campus' || activeOrder.paymentMethod === 'payroll') {
                                updateBalance(activeOrder.totalAmount);
                              }
                            }
                          }}
                          className="mt-2 px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-lg hover:bg-red-500/40 transition-colors"
                        >
                          Cancel Order ({Math.ceil((120000 - (now - new Date(activeOrder.timestamp).getTime())) / 1000)}s left)
                        </button>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${activeOrder.priorityLane ? 'bg-purple-600' : 'bg-blue-600'}`}>
                      {activeOrder.priorityLane ? 'Priority' : 'Standard'}
                    </span>
                  </div>

                  <div className="relative pl-6">
                    {/* The Beam Background */}
                    <div className="absolute left-0 top-2 bottom-6 w-1 bg-midnight-800 rounded-full overflow-hidden">
                      {/* Active Beam Fill */}
                      <motion.div 
                        initial={{ height: '0%' }}
                        animate={{ height: activeStepIndex >= 2 ? '100%' : activeStepIndex === 1 ? '50%' : '10%' }}
                        transition={{ duration: 1, ease: 'easeInOut' }}
                        className={`w-full ${steps[Math.min(activeStepIndex, 2)].color} shadow-[0_0_15px_rgba(255,255,255,0.5)]`}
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
                              className={`w-10 h-10 -ml-11 rounded-xl flex items-center justify-center relative z-10 transition-colors duration-500 ${
                                isActive ? `${step.color} shadow-lg ${step.glow} animate-pulse` : 
                                isCompleted ? step.color : 'bg-midnight-800 border-2 border-midnight-700'
                              }`}
                            >
                              <step.icon className={`w-5 h-5 ${isActive || isCompleted ? 'text-white' : 'text-midnight-500'}`} />
                            </motion.div>

                            {/* Content */}
                            <div className="ml-6 flex-1">
                              <motion.h3 
                                animate={{ opacity: isActive || isCompleted ? 1 : 0.4 }}
                                className={`text-lg font-bold ${isActive ? 'text-white' : 'text-midnight-300'}`}
                              >
                                {step.label}
                              </motion.h3>
                              
                              {isActive && step.id === 'placed' && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  className="mt-1 text-midnight-300 text-xs"
                                >
                                  <p>Queue Pos: <span className="font-bold text-white ml-1">{activeOrder.queuePosition}</span></p>
                                  <p>Wait: <span className="font-bold text-white ml-1">{activeOrder.estimatedWaitTime} mins</span></p>
                                </motion.div>
                              )}

                              {isActive && step.id === 'preparing' && (
                                <motion.p 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="mt-1 text-amber-400 text-xs font-medium flex items-center"
                                >
                                  <ChefHat className="w-3 h-3 mr-1 animate-bounce" />
                                  Chef is working on it!
                                </motion.p>
                              )}
                              
                              {isActive && step.id === 'ready' && (
                                <motion.p 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="mt-1 text-emerald-400 text-xs font-medium"
                                >
                                  Please collect from counter {activeOrder.priorityLane ? 'A (Priority)' : 'B'}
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
          <div className="text-center py-10 bg-midnight-900 rounded-3xl border border-midnight-800">
             <div className="w-16 h-16 bg-midnight-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-midnight-500" />
            </div>
            <p className="text-midnight-400 font-medium">You don't have any active tokens.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderQueue;
