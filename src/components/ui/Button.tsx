import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className,
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-black uppercase tracking-widest rounded-2xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-95';
  
  const variants = {
    primary: 'bg-brand-primary-600 text-white hover:bg-brand-primary-700 focus:ring-brand-primary-500 shadow-prism hover:shadow-2xl font-bold',
    secondary: 'bg-brand-secondary-100 text-brand-secondary-700 hover:bg-brand-secondary-200 focus:ring-brand-secondary-300',
    outline: 'border-2 border-brand-primary-200 text-brand-primary-700 hover:bg-brand-primary-50 focus:ring-brand-primary-200',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  };

  const sizes = {
    sm: 'h-10 px-4 text-sm',
    md: 'h-12 px-6 text-base', // 48px touch target
    lg: 'h-14 px-8 text-lg',
  };

  const classes = twMerge(
    clsx(
      baseClasses,
      variants[variant],
      sizes[size],
      fullWidth && 'w-full',
      className
    )
  );

  return (
    <motion.button 
      whileTap={{ scale: 0.96 }} // Haptic feel
      className={classes}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
