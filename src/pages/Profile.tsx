import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, CreditCard, Clock, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import Button from '../components/ui/Button';

const Profile = () => {
  const { user, logout } = useAuth();
  const { orders } = useOrder();

  if (!user) return null;

  const pastOrders = orders.filter(o => o.status === 'collected' || o.status === 'ready');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-slate-50 pb-24"
    >
      <header className={`px-6 pt-10 pb-6 rounded-b-[40px] shadow-sm relative overflow-hidden ${
        user.role === 'student' ? 'bg-blue-600' : 'bg-purple-600'
      }`}>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-black/10 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>
        
        <div className="relative z-10 flex items-center space-x-4">
          <div className="w-20 h-20 bg-white rounded-full p-1 shadow-lg">
            <div className="w-full h-full bg-slate-200 rounded-full flex items-center justify-center overflow-hidden">
              <User className="w-10 h-10 text-slate-400" />
            </div>
          </div>
          <div className="text-white">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-white/80 font-medium capitalize">{user.role} Account</p>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* User Details Card */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-midnight-900 mb-4">Account Details</h3>
          
          <div className="space-y-4">
            <div className="flex items-center text-midnight-600">
              <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mr-4">
                <Mail className="w-5 h-5 text-midnight-400" />
              </div>
              <div>
                <p className="text-xs text-midnight-400 font-medium">Email</p>
                <p className="text-sm font-semibold">{user.id}@university.edu</p>
              </div>
            </div>

            {(user.role === 'student' || user.role === 'faculty') && (
              <div className="flex items-center text-midnight-600">
                <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center mr-4">
                  <CreditCard className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-xs text-midnight-400 font-medium">Campus Card Balance</p>
                  <p className="text-sm font-semibold text-amber-600">₹{user.balance || 0}</p>
                </div>
              </div>
            )}
            
            {user.role === 'faculty' && (
              <div className="flex items-center text-midnight-600">
                <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center mr-4">
                  <ShieldAlert className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-midnight-400 font-medium">Privileges</p>
                  <p className="text-sm font-semibold text-purple-600">Priority Queue Access</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Past Orders */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-midnight-900">Recent Orders</h3>
            <span className="text-xs font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-full">{pastOrders.length}</span>
          </div>
          
          {pastOrders.length > 0 ? (
            <div className="space-y-3">
              {pastOrders.slice(0, 3).map(order => (
                <div key={order.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mr-3">
                      <Clock className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-midnight-900">Token: {order.tokenNumber}</p>
                      <p className="text-xs text-midnight-400">{new Date(order.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="font-bold text-midnight-900">₹{order.totalAmount}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-midnight-400">
              <p className="text-sm">No recent orders found.</p>
            </div>
          )}
        </div>

        <Button 
          variant="outline" 
          fullWidth 
          onClick={logout}
          className="text-red-500 border-red-200 hover:bg-red-50 focus:ring-red-500"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Sign Out
        </Button>
      </div>
    </motion.div>
  );
};

export default Profile;
