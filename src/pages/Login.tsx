import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, GraduationCap, Users, ShieldAlert, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Login = () => {
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleLogin = (role: UserRole) => {
    setSelectedRole(role);
    setIsAuthenticating(true);
    
    // Simulate SSO delay
    setTimeout(() => {
      login(role);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden relative">
      
      {/* Image Section (Top on Mobile, Left on Desktop) */}
      <div className="w-full md:w-1/2 h-64 md:h-screen relative overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-midnight-950/20 z-10" />
        <motion.img 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1200&h=1600" 
          alt="Delicious Food"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-transparent to-transparent z-10 md:bg-gradient-to-r md:from-transparent md:to-slate-50" />
        
        <div className="absolute bottom-8 left-8 z-20 md:hidden">
           <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-3 mb-2">
            <Utensils className="w-6 h-6 text-white -rotate-3" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-md">Tap2Eat</h1>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative z-20 -mt-8 md:mt-0">
        
        {/* Decorative blobs for desktop */}
        <div className="hidden md:block absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-20 w-64 h-64 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse-fast"></div>
          <div className="absolute bottom-40 left-20 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse-fast" style={{ animationDelay: '1s' }}></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2rem] p-8 md:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)]"
        >
          <div className="hidden md:flex justify-start mb-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30 transform -rotate-3">
                <Utensils className="w-7 h-7 text-white rotate-3" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-midnight-900 tracking-tight">Tap2Eat</h1>
                <p className="text-midnight-400 text-sm font-medium">Campus Dining, Reimagined.</p>
              </div>
            </div>
          </div>

          <div className="text-center md:text-left mb-8 md:hidden">
            <p className="text-midnight-500 font-medium">Zero-friction campus dining</p>
          </div>

          <AnimatePresence mode="wait">
            {!isAuthenticating ? (
              <motion.div 
                key="login-options"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-midnight-800 font-bold mb-4">Select your portal</h3>

                <button 
                  onClick={() => handleLogin('student')}
                  className="w-full group bg-white border border-midnight-100 hover:border-blue-500 rounded-2xl p-4 flex items-center transition-all shadow-sm hover:shadow-md"
                >
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div className="ml-4 text-left flex-1">
                    <p className="font-bold text-midnight-900 group-hover:text-blue-600 transition-colors">Student SSO</p>
                    <p className="text-xs text-midnight-400">Login with university ID</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-midnight-300 group-hover:text-blue-600 transition-colors" />
                </button>
                
                <button 
                  onClick={() => handleLogin('faculty')}
                  className="w-full group bg-white border border-midnight-100 hover:border-purple-500 rounded-2xl p-4 flex items-center transition-all shadow-sm hover:shadow-md"
                >
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="ml-4 text-left flex-1">
                    <p className="font-bold text-midnight-900 group-hover:text-purple-600 transition-colors">Faculty & Staff</p>
                    <p className="text-xs text-midnight-400">Fast-track & payroll access</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-midnight-300 group-hover:text-purple-600 transition-colors" />
                </button>
                
                <div className="pt-6 mt-6 border-t border-slate-100">
                  <button 
                    onClick={() => handleLogin('admin')}
                    className="w-full group bg-slate-50 border border-transparent hover:border-slate-300 rounded-2xl p-4 flex items-center transition-all"
                  >
                    <div className="w-10 h-10 bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="ml-4 text-left flex-1">
                      <p className="font-semibold text-slate-700">Admin Portal</p>
                    </div>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="authenticating"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-16"
              >
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-slate-100 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-20 h-20 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShieldAlert className="w-6 h-6 text-amber-500" />
                  </div>
                </div>
                <h3 className="mt-8 text-xl font-bold text-midnight-900">Authenticating</h3>
                <p className="mt-2 text-midnight-500 font-medium">Securing connection via SSO...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
