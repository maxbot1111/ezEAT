import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, Zap, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import MenuGrid from '../components/ui/MenuGrid';
import FloatingCart from '../components/ui/FloatingCart';
import { useNavigate } from 'react-router-dom';

const FacultyDashboard = () => {
  const { user, logout, updateBalance } = useAuth();
  const { orders, cancelOrder } = useOrder();
  const navigate = useNavigate();

  const userActiveOrders = orders.filter(o => o.userId === user?.id && o.status !== 'collected');

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="min-h-screen relative"
    >
      <header className="bg-white/90 backdrop-blur-md px-6 py-8 sticky top-0 z-30 flex justify-between items-center border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <div className="w-2 h-2 bg-brand-secondary-500 rounded-full animate-pulse" />
            <p className="text-[10px] text-brand-primary-600 font-black uppercase tracking-widest">
              Elite Staff Access
            </p>
          </div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight flex items-center">
            Staff Lounge
          </h1>
        </div>
        <button 
          onClick={logout}
          className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-brand-primary-50 hover:text-brand-primary-600 transition-all shadow-inner"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </header>

      {/* Active Order Banners (Staff Prism Style) */}
      <div className="px-6 mt-6 space-y-4">
        {userActiveOrders.map(activeOrder => (
          <motion.div 
            key={activeOrder.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/queue')}
            className="bg-brand-primary-950 text-white rounded-[2.5rem] p-6 shadow-2xl flex justify-between items-center cursor-pointer relative overflow-hidden group"
          >
            {/* Staff Priority Background */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-primary-600/30 rounded-full blur-[60px] -mr-16 -mt-16 group-hover:bg-brand-primary-500/50 transition-colors" />
            
            <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-2">
                <Star className="w-3 h-3 text-brand-secondary-400 fill-current" />
                <p className="text-brand-primary-300 text-[10px] font-black uppercase tracking-widest">Priority Lane</p>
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
              <p className="text-brand-primary-400 text-[10px] font-black uppercase tracking-wider">In Queue</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Greeting */}
      <div className="px-6 mt-10 mb-2">
        <h2 className="text-3xl font-display font-black text-slate-900 tracking-tight leading-tight">Welcome back,<br />{user?.name}</h2>
      </div>

      {/* Menu Area */}
      <MenuGrid />
      <FloatingCart />
    </motion.div>
  );
};

export default FacultyDashboard;
