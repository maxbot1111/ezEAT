import React from 'react';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import MenuGrid from '../components/ui/MenuGrid';
import FloatingCart from '../components/ui/FloatingCart';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const { orders } = useOrder();
  const navigate = useNavigate();

  const userActiveOrders = orders.filter(o => o.userId === user?.id && o.status !== 'collected');

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="min-h-screen relative"
    >
      <header className="bg-white px-6 py-8 sticky top-0 z-30 flex justify-between items-center bg-white/90 backdrop-blur-md pb-4">
        <div>
          <p className="text-sm text-slate-500 font-medium">Delivering to</p>
          <h1 className="text-2xl font-display font-bold text-slate-900 flex items-center mt-0.5">
            Campus <span className="text-amber-500 ml-2 text-xl">▾</span>
          </h1>
        </div>
        <button 
          onClick={logout}
          className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shadow-sm"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* Active Order Banners (Token Trackers) */}
      <div className="px-4 mt-2 space-y-3">
        {userActiveOrders.map(activeOrder => (
          <motion.div 
            key={activeOrder.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/queue')}
            className="bg-slate-900 text-white rounded-[1.5rem] p-5 shadow-premium flex justify-between items-center cursor-pointer relative overflow-hidden"
          >
            {/* Beam effect background */}
            <div className="absolute top-0 left-0 w-full h-1 bg-white/20">
              <motion.div 
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-1/2 h-full bg-white/60 blur-sm"
              />
            </div>
            
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Live Order</p>
              <h3 className="font-display font-bold text-xl">Token {activeOrder.tokenNumber}</h3>
            </div>
            <div className="text-right">
              <p className="text-4xl font-display font-black text-amber-400">{activeOrder.queuePosition}</p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">in queue</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Greeting */}
      <div className="px-6 mt-6 mb-2">
        <h2 className="text-2xl font-display font-bold text-slate-800">What's on your mind?</h2>
      </div>

      {/* Menu Area */}
      <MenuGrid />
      <FloatingCart />
    </motion.div>
  );
};

export default StudentDashboard;
