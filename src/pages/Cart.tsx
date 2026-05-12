import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';

const Cart = () => {
  const { cart, addToCart, removeFromCart, totalAmount, itemCount } = useCart();
  const navigate = useNavigate();

  if (itemCount === 0) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-[1.5rem] flex items-center justify-center mb-6 shadow-sm border border-slate-100">
          <ShoppingBag className="w-12 h-12 text-slate-300" />
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Your Cart is Empty</h2>
        <p className="text-slate-500 mb-8">Looks like you haven't added any food yet.</p>
        <Button onClick={() => navigate(-1)} className="shadow-prism">
          Start Ordering
        </Button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen pb-32"
    >
      <header className="px-6 py-6 bg-white/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between pb-4 border-b border-slate-100">
        <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">Your Cart</h1>
        <span className="bg-brand-primary-50 text-brand-primary-700 border border-brand-primary-100 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
          {itemCount} Items
        </span>
      </header>

      <div className="px-4 py-6 space-y-4">
        <AnimatePresence>
          {cart.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, x: -20 }}
              className="bg-white rounded-[1.5rem] p-4 shadow-premium border border-slate-100 flex items-center space-x-4"
            >
              <div className="w-20 h-20 rounded-[1rem] overflow-hidden bg-slate-50 flex-shrink-0">
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-1">
                <h3 className="font-display font-bold text-slate-900 line-clamp-1 leading-tight">{item.name}</h3>
                <p className="font-bold text-slate-700 mt-1 text-sm">₹{item.price}</p>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100">
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-white rounded-lg transition-colors shadow-sm"
                    >
                      {item.quantity === 1 ? <Trash2 className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4" />}
                    </button>
                    <span className="w-8 text-center font-bold text-sm text-slate-800">{item.quantity}</span>
                    <button 
                      onClick={() => addToCart(item)}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-white rounded-lg transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <span className="font-display font-black text-slate-900">₹{item.price * item.quantity}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="fixed bottom-24 left-0 right-0 px-6 z-40">
        <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-slate-100 max-w-md mx-auto relative overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <span className="text-slate-500 font-bold text-sm uppercase tracking-widest">Grand Total</span>
            <span className="text-3xl font-display font-black text-slate-900 tracking-tight">₹{totalAmount}</span>
          </div>
          <Button 
            fullWidth 
            size="lg" 
            onClick={() => navigate('/checkout')}
            className="shadow-prism text-lg flex justify-between items-center px-8 rounded-2xl font-display font-black uppercase tracking-widest"
          >
            <span>Checkout</span>
            <ArrowRight className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default Cart;
