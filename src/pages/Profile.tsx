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
      className="min-h-screen bg-[#fcfcfc] pb-24"
    >
      <header className={`px-6 pt-10 pb-12 rounded-b-[3rem] shadow-prism relative overflow-hidden bg-brand-primary-950`}>
        {/* Decorative Prism Elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-primary-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-brand-secondary-500/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4"></div>
        
        <div className="relative z-10 flex items-center space-x-5">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-[2.5rem] p-1 shadow-2xl border border-white/20">
            <div className="w-full h-full bg-brand-primary-900 rounded-[2rem] flex items-center justify-center overflow-hidden">
              <User className="w-10 h-10 text-brand-primary-400" />
            </div>
          </div>
          <div className="text-white">
            <h1 className="text-3xl font-display font-black tracking-tight">{user.name}</h1>
            <div className="flex items-center mt-1">
               <span className="bg-brand-secondary-500 text-brand-secondary-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter mr-2">{user.role}</span>
               <p className="text-white/60 text-xs font-medium">Premium Member</p>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* User Details Card */}
        <div className="bg-white rounded-[2rem] p-6 shadow-premium border border-slate-100">
          <h3 className="text-xl font-display font-bold text-slate-900 mb-6">Account Details</h3>
          
          <div className="space-y-4">
            <div className="flex items-center text-slate-600">
              <div className="w-12 h-12 bg-slate-50 rounded-[1rem] flex items-center justify-center mr-4 shadow-sm border border-slate-100">
                <Mail className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">Email</p>
                <p className="text-sm font-bold text-slate-800">{user.id}@university.edu</p>
              </div>
            </div>

            {(user.role === 'student' || user.role === 'faculty') && (
              <div className="flex items-center text-slate-600">
                <div className="w-12 h-12 bg-brand-primary-50 rounded-[1.2rem] flex items-center justify-center mr-4 shadow-inner border border-brand-primary-100">
                  <CreditCard className="w-5 h-5 text-brand-primary-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-black uppercase tracking-widest mb-0.5">Wallet Balance</p>
                  <p className="text-xl font-display font-black text-brand-primary-600 leading-none">₹{user.balance || 0}</p>
                </div>
              </div>
            )}
            
            {user.role === 'faculty' && (
              <div className="flex items-center text-slate-600">
                <div className="w-12 h-12 bg-brand-secondary-50 rounded-[1rem] flex items-center justify-center mr-4 shadow-sm border border-brand-secondary-100">
                  <ShieldAlert className="w-5 h-5 text-brand-secondary-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-black uppercase tracking-widest mb-0.5">Privileges</p>
                  <p className="text-sm font-bold text-brand-secondary-600">Priority Lane Access</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Past Orders */}
        <div className="bg-white rounded-[2rem] p-6 shadow-premium border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-slate-900">Recent Orders</h3>
            <span className="text-[10px] font-black text-brand-primary-500 bg-brand-primary-50 px-3 py-1.5 rounded-full border border-brand-primary-100 uppercase tracking-widest">{pastOrders.length} History</span>
          </div>
          
          {pastOrders.length > 0 ? (
            <div className="space-y-3">
              {pastOrders.slice(0, 3).map(order => (
                <div key={order.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-[1rem] transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center mr-4">
                      <Clock className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-display font-bold text-slate-900">Token {order.tokenNumber}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">{new Date(order.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="font-display font-bold text-slate-900">₹{order.totalAmount}</span>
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
          className="text-red-500 border-red-100 bg-white hover:bg-red-50 hover:border-red-200 focus:ring-red-500 rounded-2xl shadow-sm font-display font-bold uppercase tracking-wider h-14"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Sign Out
        </Button>
      </div>
    </motion.div>
  );
};

export default Profile;
