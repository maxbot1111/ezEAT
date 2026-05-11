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
            onClick={() => navigate('/checkout')}
            className="bg-midnight-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-xl shadow-midnight-900/20 cursor-pointer border border-midnight-700"
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <ShoppingBag className="w-6 h-6 text-amber-400" />
                <span className="absolute -top-1 -right-2 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {itemCount}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-midnight-300">Total</span>
                <span className="font-bold">₹{totalAmount}</span>
              </div>
            </div>
            
            <div className="flex items-center text-amber-400 font-medium text-sm">
              View Cart
              <ChevronRight className="w-5 h-5 ml-1" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FloatingCart;
