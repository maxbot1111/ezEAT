import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Wallet, Smartphone, ArrowLeft, CheckCircle, Utensils, ShoppingBag, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, totalAmount, clearCart } = useCart();
  const { placeOrder } = useOrder();
  const { user, updateBalance } = useAuth();
  
  const [step, setStep] = useState<'payment' | 'otp' | 'success'>('payment');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway'>('dine_in');
  const [otp, setOtp] = useState(['', '', '', '']);

  const paymentMethods = [
    { id: 'upi', name: 'UPI', icon: Smartphone, description: 'Google Pay, PhonePe, Paytm' },
    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, description: 'Visa, Mastercard, RuPay' },
    { id: 'campus', name: 'Campus Card', icon: Wallet, description: `Balance: ₹${user?.balance || 0}` },
  ];

  if (user?.role === 'faculty') {
    paymentMethods.push({
      id: 'payroll', name: 'Internal Payroll', icon: Wallet, description: 'Deduct from next month salary'
    });
  }

  const handlePaymentSubmit = () => {
    if (!selectedMethod) return;
    setStep('otp');
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow 1 char
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus logic would go here in a real app
    if (index === 3 && value) {
      // Simulate verification
      setTimeout(() => {
        completeOrder();
      }, 800);
    }
  };

  const completeOrder = () => {
    const newOrder = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user?.id || 'unknown',
      items: cart,
      totalAmount,
      status: 'placed' as const,
      timestamp: new Date(),
      priorityLane: user?.role === 'faculty',
      paymentMethod: selectedMethod || 'unknown',
      orderType,
    };
    
    placeOrder(newOrder);
    
    // Deduct balance for campus card or internal payroll
    if (selectedMethod === 'campus' || selectedMethod === 'payroll') {
      updateBalance(-totalAmount);
    }
    
    setStep('success');
    
    setTimeout(() => {
      clearCart();
      navigate('/queue');
    }, 2000);
  };

  if (cart.length === 0 && step !== 'success') {
    navigate(-1);
    return null;
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] flex flex-col relative overflow-hidden">
      <header className="px-4 py-6 flex items-center bg-white/90 backdrop-blur-md sticky top-0 z-10 pb-4">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-display font-bold text-slate-900 ml-2">Checkout</h1>
      </header>

      <div className="flex-1 px-4 py-6 z-10 flex flex-col">
        <AnimatePresence mode="wait">
          {step === 'payment' && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div className="bg-white rounded-[1.5rem] p-6 shadow-premium mb-6 border border-slate-100 text-center">
                <p className="text-slate-500 text-sm font-medium mb-1">Amount to Pay</p>
                <h2 className="text-4xl font-display font-black text-slate-900">₹{totalAmount}</h2>
              </div>

              <h3 className="text-lg font-display font-bold text-slate-900 mb-3 px-2">Order Type</h3>
              <div className="flex space-x-3 mb-6 px-1">
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setOrderType('dine_in')}
                  className={`flex-1 rounded-[2rem] p-6 flex flex-col items-center justify-center cursor-pointer transition-all border-2 ${
                    orderType === 'dine_in' 
                      ? 'border-brand-primary-500 bg-brand-primary-50/50 shadow-prism' 
                      : 'border-slate-100 bg-white shadow-sm hover:border-slate-200'
                  }`}
                >
                  <Utensils className={`w-8 h-8 mb-3 ${orderType === 'dine_in' ? 'text-brand-primary-600' : 'text-slate-300'}`} />
                  <span className={`font-display font-black uppercase tracking-widest text-[10px] ${orderType === 'dine_in' ? 'text-brand-primary-900' : 'text-slate-500'}`}>Dine In</span>
                </motion.div>
                
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setOrderType('takeaway')}
                  className={`flex-1 rounded-[2rem] p-6 flex flex-col items-center justify-center cursor-pointer transition-all border-2 ${
                    orderType === 'takeaway' 
                      ? 'border-brand-primary-500 bg-brand-primary-50/50 shadow-prism' 
                      : 'border-slate-100 bg-white shadow-sm hover:border-slate-200'
                  }`}
                >
                  <ShoppingBag className={`w-8 h-8 mb-3 ${orderType === 'takeaway' ? 'text-brand-primary-600' : 'text-slate-300'}`} />
                  <span className={`font-display font-black uppercase tracking-widest text-[10px] ${orderType === 'takeaway' ? 'text-brand-primary-900' : 'text-slate-500'}`}>Takeaway</span>
                </motion.div>
              </div>

              <h3 className="text-lg font-display font-bold text-slate-900 mb-4 px-2">Payment Method</h3>
              <div className="space-y-3 flex-1 px-1">
                {paymentMethods.map(method => (
                  <motion.div
                    key={method.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`bg-white rounded-[2rem] p-5 border-2 flex items-center cursor-pointer transition-all ${
                      selectedMethod === method.id 
                        ? 'border-brand-primary-500 shadow-prism bg-brand-primary-50/30' 
                        : 'border-transparent shadow-sm border border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mr-5 shadow-sm transition-colors ${
                      selectedMethod === method.id ? 'bg-brand-primary-600 text-white shadow-prism' : 'bg-slate-50 text-slate-400'
                    }`}>
                      <method.icon className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-slate-900">{method.name}</p>
                      <p className="text-xs text-slate-500">{method.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button 
                onClick={handlePaymentSubmit}
                disabled={!selectedMethod}
                className="w-full bg-brand-primary-600 hover:bg-brand-primary-700 text-white font-black uppercase tracking-widest text-xs py-5 rounded-2xl shadow-prism transition-all active:scale-[0.98] mt-6 flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none"
              >
                Complete Purchase
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </motion.div>
          )}

          {step === 'otp' && (
            <motion.div 
              key="otp"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1 flex flex-col items-center justify-center"
            >
              <div className="bg-white p-8 rounded-[2rem] shadow-premium border border-slate-100 text-center max-w-sm w-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary-100">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 10 }}
                    className="h-full bg-brand-primary-600 shadow-prism"
                  />
                </div>
                
                <div className="w-20 h-20 bg-brand-primary-50 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-inner border border-brand-primary-100">
                  <Wallet className="w-10 h-10 text-brand-primary-600" />
                </div>
                <h3 className="text-2xl font-display font-bold text-slate-900 mb-2">Verify Payment</h3>
                <p className="text-slate-500 text-sm mb-8 px-4">Enter the 4-digit PIN for your {selectedMethod === 'campus' ? 'Campus Card' : 'payment method'}.</p>
                
                <div className="flex justify-center space-x-4 mb-8">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      type="number"
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      className="w-14 h-14 text-center text-2xl font-display font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-sm"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div 
              key="success"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15 }}
                className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20 border border-emerald-100"
              >
                <CheckCircle className="w-12 h-12 text-emerald-500" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Payment Successful!</h2>
              <p className="text-slate-500 font-medium">Redirecting to live tracking...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Checkout;
