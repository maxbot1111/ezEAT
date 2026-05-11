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
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-95';
  
  const variants = {
    primary: 'bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500 shadow-md shadow-amber-500/20',
    secondary: 'bg-midnight-800 text-white hover:bg-midnight-900 focus:ring-midnight-800',
    outline: 'border-2 border-midnight-200 text-midnight-800 hover:bg-midnight-50 focus:ring-midnight-500',
    ghost: 'text-midnight-600 hover:bg-midnight-100 hover:text-midnight-900',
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
