import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Wallet, Smartphone, ArrowLeft, CheckCircle } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-hidden">
      <header className="px-4 py-6 flex items-center bg-white shadow-sm z-10 rounded-b-3xl">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-midnight-600">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-midnight-900 ml-2">Checkout</h1>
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
              <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 border border-midnight-50">
                <p className="text-midnight-500 text-sm font-medium mb-1">Amount to Pay</p>
                <h2 className="text-4xl font-bold text-midnight-900">₹{totalAmount}</h2>
              </div>

              <h3 className="text-lg font-bold text-midnight-900 mb-4">Payment Method</h3>
              <div className="space-y-3 flex-1">
                {paymentMethods.map(method => (
                  <motion.div
                    key={method.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`bg-white rounded-2xl p-4 border-2 flex items-center cursor-pointer transition-colors ${
                      selectedMethod === method.id 
                        ? 'border-amber-500 bg-amber-50/30' 
                        : 'border-transparent shadow-sm'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                      selectedMethod === method.id ? 'bg-amber-500 text-white' : 'bg-midnight-50 text-midnight-500'
                    }`}>
                      <method.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-midnight-900">{method.name}</p>
                      <p className="text-xs text-midnight-400">{method.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <Button 
                fullWidth 
                size="lg" 
                disabled={!selectedMethod}
                onClick={handlePaymentSubmit}
                className="mt-6 shadow-xl shadow-amber-500/20"
              >
                Proceed to Pay
              </Button>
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
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-midnight-100 text-center max-w-sm w-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-amber-500">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 10 }}
                    className="h-full bg-amber-300"
                  />
                </div>
                
                <Wallet className="w-16 h-16 text-amber-500 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-midnight-900 mb-2">Verify Payment</h3>
                <p className="text-midnight-500 text-sm mb-8">Enter the 4-digit PIN for your {selectedMethod === 'campus' ? 'Campus Card' : 'payment method'}.</p>
                
                <div className="flex justify-center space-x-4 mb-8">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      type="number"
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      className="w-14 h-14 text-center text-2xl font-bold bg-midnight-50 border border-midnight-100 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500"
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
                className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/30"
              >
                <CheckCircle className="w-12 h-12 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold text-midnight-900 mb-2">Payment Successful!</h2>
              <p className="text-midnight-500">Redirecting to live tracking...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Checkout;
