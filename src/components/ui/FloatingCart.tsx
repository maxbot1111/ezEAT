import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const FloatingCart = () => {
  const { itemCount, totalAmount } = useCart();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {itemCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-24 left-4 right-4 z-40"
        >
          <motion.div 
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/cart')}
            className="bg-brand-primary-600 text-white rounded-[2rem] p-5 flex items-center justify-between shadow-prism cursor-pointer relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-brand-primary-700 to-brand-primary-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="relative z-10 flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-brand-primary-100 uppercase tracking-widest">{itemCount} {itemCount === 1 ? 'ITEM' : 'ITEMS'}</span>
                <span className="font-display font-black text-xl leading-tight">₹{totalAmount}</span>
              </div>
            </div>
            
            <div className="relative z-10 flex items-center text-white font-black font-display uppercase tracking-widest text-xs bg-white/10 px-4 py-2 rounded-xl border border-white/10">
              View Cart
              <ChevronRight className="w-4 h-4 ml-1 stroke-[3px]" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingCart;
