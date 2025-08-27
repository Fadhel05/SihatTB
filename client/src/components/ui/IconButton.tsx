import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/styles/motion';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'selected' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const iconButtonVariants = {
  base: "inline-flex items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 transition-all duration-150 will-change-transform disabled:pointer-events-none disabled:opacity-50",
  
  default: "bg-primary-50 text-primary-600 hover:bg-primary-100 border border-primary-100 active:scale-[0.95] shadow-sm hover:shadow-md",
  
  selected: "bg-primary-600 text-white hover:bg-primary-700 active:scale-[0.95] shadow-sm hover:shadow-md",
  
  ghost: "bg-transparent text-primary-600 hover:bg-primary-50 active:bg-primary-100 active:scale-[0.95]"
};

const sizeVariants = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-12 w-12"
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ 
    className,
    variant = 'default',
    size = 'md',
    disabled = false,
    children,
    ...props
  }, ref) => {
    const isReduced = useReducedMotion();
    
    const buttonClass = cn(
      iconButtonVariants.base,
      iconButtonVariants[variant],
      sizeVariants[size],
      isReduced && "active:scale-100", // Remove scale animation if reduced motion
      className
    );

    if (!isReduced) {
      return (
        <motion.button
          ref={ref}
          className={buttonClass}
          disabled={disabled}
          whileTap={!disabled ? { scale: 0.95 } : undefined}
          whileHover={!disabled ? { scale: 1.02 } : undefined}
          {...props}
        >
          {children}
        </motion.button>
      );
    }

    return (
      <button
        ref={ref}
        className={buttonClass}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';