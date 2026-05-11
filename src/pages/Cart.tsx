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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-midnight-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12 text-midnight-300" />
        </div>
        <h2 className="text-2xl font-bold text-midnight-900 mb-2">Your Cart is Empty</h2>
        <p className="text-midnight-500 mb-8">Looks like you haven't added any food yet.</p>
        <Button onClick={() => navigate(-1)} className="shadow-lg shadow-amber-500/20">
          Browse Menu
        </Button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-slate-50 pb-32"
    >
      <header className="px-6 py-6 bg-white shadow-sm sticky top-0 z-30 flex items-center justify-between rounded-b-3xl">
        <h1 className="text-2xl font-bold text-midnight-900">Your Cart</h1>
        <span className="bg-amber-100 text-amber-700 text-sm font-bold px-3 py-1 rounded-full">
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
              className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center space-x-4"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-midnight-50 flex-shrink-0">
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
              </div>
              
              <div className="flex-1">
                <h3 className="font-bold text-midnight-900 line-clamp-1">{item.name}</h3>
                <p className="font-bold text-amber-600 mt-1">₹{item.price}</p>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center bg-midnight-50 rounded-lg p-1">
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 flex items-center justify-center text-midnight-600 hover:bg-white rounded-md transition-colors shadow-sm"
                    >
                      {item.quantity === 1 ? <Trash2 className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4" />}
                    </button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => addToCart(item)}
                      className="w-8 h-8 flex items-center justify-center text-midnight-600 hover:bg-white rounded-md transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <span className="font-bold text-midnight-900">₹{item.price * item.quantity}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="fixed bottom-20 left-0 right-0 px-4 z-40">
        <div className="bg-white rounded-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border border-slate-100 max-w-md mx-auto">
          <div className="flex justify-between items-center mb-4">
            <span className="text-midnight-500 font-medium">Total Amount</span>
            <span className="text-2xl font-black text-midnight-900">₹{totalAmount}</span>
          </div>
          <Button 
            fullWidth 
            size="lg" 
            onClick={() => navigate('/checkout')}
            className="shadow-xl shadow-amber-500/20 text-lg flex justify-between items-center px-6"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default Cart;
