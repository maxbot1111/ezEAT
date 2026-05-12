import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, GraduationCap, Users, ShieldAlert, ChevronRight, ArrowLeft, Mail, Lock, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Login = () => {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [view, setView] = useState<'portals' | 'form'>('portals');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSelectPortal = (role: UserRole) => {
    setSelectedRole(role);
    setView('form');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsAuthenticating(true);
    
    // Simulate authentication delay
    setTimeout(() => {
      login(selectedRole);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] flex flex-col md:flex-row overflow-hidden relative">
      
      {/* Decorative Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-brand-primary-500/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-brand-secondary-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Image Section (Top on Mobile, Left on Desktop) */}
      <div className="w-full md:w-1/2 h-64 md:h-screen relative overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-brand-primary-950/40 z-10" />
        <motion.img 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200&h=1600" 
          alt="Premium Dining"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-primary-950 via-transparent to-transparent z-10 md:bg-gradient-to-r md:from-transparent md:to-[#fcfcfc]" />
        
        <div className="absolute bottom-12 left-12 z-20 hidden md:block">
           <div className="w-16 h-16 bg-brand-primary-600 rounded-[1.5rem] flex items-center justify-center shadow-2xl mb-4">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-6xl font-display font-black text-white tracking-tighter leading-none">ezEAT</h1>
          <p className="text-brand-primary-200 text-xl font-medium mt-2">Next-Gen Campus Dining.</p>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative z-20 -mt-12 md:mt-0">
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "circOut" }}
          className="w-full max-w-md bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-12 shadow-prism relative"
        >
          {/* Logo for mobile */}
          <div className="md:hidden flex flex-col items-center mb-8">
            <div className="w-14 h-14 bg-brand-primary-600 rounded-2xl flex items-center justify-center shadow-lg mb-3">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">ezEAT</h1>
          </div>

          <AnimatePresence mode="wait">
            {!isAuthenticating && view === 'portals' && (
              <motion.div 
                key="login-options"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4"
              >
                <div className="mb-8">
                  <h3 className="text-2xl font-display font-black text-slate-900 tracking-tight">Welcome Back</h3>
                  <p className="text-slate-500 font-medium text-sm">Choose your portal to continue</p>
                </div>

                <button 
                  onClick={() => handleSelectPortal('student')}
                  className="w-full group bg-slate-50 hover:bg-brand-primary-50 rounded-2xl p-5 flex items-center transition-all border border-transparent hover:border-brand-primary-200"
                >
                  <div className="w-14 h-14 bg-white text-brand-primary-600 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-brand-primary-600 group-hover:text-white transition-all">
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <div className="ml-4 text-left flex-1">
                    <p className="font-black text-slate-900 uppercase tracking-widest text-[10px] mb-1">Academy Portal</p>
                    <p className="font-bold text-slate-700 text-lg leading-none">Student Login</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-brand-primary-600 group-hover:translate-x-1 transition-all" />
                </button>
                
                <button 
                  onClick={() => handleSelectPortal('faculty')}
                  className="w-full group bg-slate-50 hover:bg-brand-secondary-50 rounded-2xl p-5 flex items-center transition-all border border-transparent hover:border-brand-secondary-200"
                >
                  <div className="w-14 h-14 bg-white text-brand-secondary-600 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-brand-secondary-600 group-hover:text-white transition-all">
                    <Users className="w-7 h-7" />
                  </div>
                  <div className="ml-4 text-left flex-1">
                    <p className="font-black text-slate-900 uppercase tracking-widest text-[10px] mb-1">Staff Lounge</p>
                    <p className="font-bold text-slate-700 text-lg leading-none">Faculty Access</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-brand-secondary-600 group-hover:translate-x-1 transition-all" />
                </button>
                
                <div className="pt-6">
                  <button 
                    onClick={() => handleSelectPortal('admin')}
                    className="w-full group bg-white border border-slate-100 hover:border-slate-300 rounded-2xl p-4 flex items-center transition-all justify-center"
                  >
                    <ShieldAlert className="w-5 h-5 text-slate-400 mr-2" />
                    <span className="font-black uppercase tracking-widest text-xs text-slate-500">Admin Control Center</span>
                  </button>
                </div>
              </motion.div>
            )}

            {!isAuthenticating && view === 'form' && (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center">
                  <button 
                    onClick={() => setView('portals')}
                    className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors mr-4"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <div>
                    <h3 className="text-xl font-display font-black text-slate-900 capitalize tracking-tight leading-none">
                      {selectedRole} Portal
                    </h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Security Verification</p>
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Official Email</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full pl-11 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-brand-primary-500 transition-all font-medium"
                        placeholder="username@university.edu"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Access Key</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-400" />
                      </div>
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full pl-11 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-brand-primary-500 transition-all font-medium"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full bg-brand-primary-600 hover:bg-brand-primary-700 text-white font-black uppercase tracking-widest text-xs py-5 rounded-2xl shadow-prism transition-all active:scale-[0.98] mt-4 flex items-center justify-center"
                  >
                    <span>Authenticate</span>
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </button>
                </form>
              </motion.div>
            )}

            {isAuthenticating && (
              <motion.div 
                key="authenticating"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-16"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-slate-100 rounded-full" />
                  <div className="absolute top-0 left-0 w-24 h-24 border-4 border-brand-primary-600 rounded-full border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShieldAlert className="w-8 h-8 text-brand-primary-600" />
                  </div>
                </div>
                <h3 className="mt-8 text-2xl font-display font-black text-slate-900">Verifying...</h3>
                <p className="mt-2 text-slate-500 font-bold uppercase tracking-widest text-xs">Accessing Secure Database</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
