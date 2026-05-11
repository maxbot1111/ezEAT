import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShoppingCart, Clock, User as UserIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const BottomNav = () => {
  const { user } = useAuth();
  const { itemCount } = useCart();

  if (!user || user.role === 'admin') return null; // Admin has different layout

  const navItems = [
    { name: 'Home', path: `/${user.role}`, icon: Home },
    { name: 'Cart', path: '/cart', icon: ShoppingCart, badge: itemCount > 0 ? itemCount : null },
    { name: 'Queue', path: '/queue', icon: Clock },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-white/80 backdrop-blur-xl border border-white shadow-premium px-6 py-4 z-50 rounded-[2rem] pb-safe">
      <nav className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `relative flex flex-col items-center p-2 rounded-xl transition-colors ${
                isActive ? 'text-amber-500' : 'text-midnight-400 hover:text-midnight-600'
              }`
            }
          >
            {({ isActive }) => (
              <motion.div 
                whileTap={{ scale: 0.8 }}
                className="relative flex flex-col items-center"
              >
                <item.icon className={`w-6 h-6 mb-1 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className="text-[10px] font-medium">{item.name}</span>
                
                {item.badge && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-2 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-sm"
                  >
                    {item.badge}
                  </motion.div>
                )}
                
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-indicator"
                    className="absolute -bottom-2 w-1 h-1 bg-amber-500 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default BottomNav;
