import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Search, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import MenuGrid from '../components/ui/MenuGrid';
import FloatingCart from '../components/ui/FloatingCart';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user, logout, updateBalance } = useAuth();
  const { orders, cancelOrder } = useOrder();
  const navigate = useNavigate();

  const userActiveOrders = orders.filter(o => o.userId === user?.id && o.status !== 'collected');

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="min-h-screen relative bg-slate-50"
    >
      <header className="bg-white/80 backdrop-blur-lg px-6 pt-8 pb-4 sticky top-0 z-30 border-b border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-brand-primary-600 rounded-2xl flex items-center justify-center shadow-prism mr-4">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center">
                <h1 className="text-xl font-display font-black text-slate-900 tracking-tight">ezEAT</h1>
                <span className="bg-brand-secondary-100 text-brand-secondary-700 text-[10px] font-bold px-2 py-0.5 rounded-full ml-2 uppercase tracking-tighter">Campus</span>
              </div>
              <p className="text-xs text-slate-500 font-medium flex items-center">
                University Main Campus
                <span className="mx-1">•</span>
                Building A
              </p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/profile')}
            className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-all shadow-sm overflow-hidden"
          >
            <User className="w-6 h-6 text-brand-primary-600" />
          </button>
        </div>

        {/* Integrated Search Bar */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-brand-primary-400 group-focus-within:text-brand-primary-600 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-12 pr-4 py-4 border-none rounded-2xl leading-5 bg-slate-100/80 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20 focus:bg-white sm:text-sm font-semibold transition-all shadow-inner"
            placeholder="Search for something delicious..."
          />
          <div className="absolute inset-y-0 right-4 flex items-center">
             <div className="h-6 w-[1px] bg-slate-200 mx-2"></div>
             <button className="text-brand-primary-600 text-xs font-black uppercase tracking-widest hover:text-brand-primary-700 transition-colors">Find</button>
          </div>
        </div>
      </header>

      {/* Active Order Banners (Prism Style) */}
      <div className="px-6 mt-6 space-y-4">
        {userActiveOrders.map(activeOrder => (
          <motion.div 
            key={activeOrder.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/queue')}
            className="bg-brand-primary-950 text-white rounded-[2rem] p-6 shadow-2xl flex justify-between items-center cursor-pointer relative overflow-hidden group"
          >
            {/* Prism Background Effect */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary-600/20 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-brand-primary-500/40 transition-colors" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-brand-secondary-500/10 rounded-full blur-2xl -ml-10 -mb-10" />
            
            <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-brand-secondary-400 rounded-full animate-pulse" />
                <p className="text-brand-primary-300 text-[10px] font-black uppercase tracking-widest">In Preparation</p>
              </div>
              <h3 className="font-display font-black text-2xl tracking-tight">Token #{activeOrder.tokenNumber}</h3>
              
              {activeOrder.status === 'placed' && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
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
                  className="mt-4 px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-white/10"
                >
                  Cancel Order
                </button>
              )}
            </div>
            
            <div className="text-right relative z-10">
              <p className="text-5xl font-display font-black text-brand-secondary-400 leading-none mb-1">{activeOrder.queuePosition}</p>
              <p className="text-brand-primary-400 text-[10px] font-black uppercase tracking-wider">Queue Pos</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Menu Area */}
      <MenuGrid />
      <FloatingCart />
    </motion.div>
  );
};

export default StudentDashboard;
