import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/styles/motion';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'fab';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const buttonVariants = {
  base: "inline-flex items-center justify-center gap-2 rounded-xl px-4 h-11 min-w-[44px] text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 transition-all duration-150 will-change-transform disabled:pointer-events-none",
  
  primary: "bg-primary-600 text-white hover:bg-primary-700 shadow-sm hover:shadow-md active:scale-[0.98] disabled:opacity-50",
  
  secondary: "bg-white text-primary-700 border border-primary-200 hover:bg-primary-50 shadow-sm hover:shadow-md active:scale-[0.98] disabled:opacity-50",
  
  ghost: "bg-transparent text-primary-700 hover:bg-primary-50 active:bg-primary-100 active:scale-[0.98] disabled:opacity-50",
  
  danger: "bg-danger-600 text-white hover:bg-danger-700 shadow-sm hover:shadow-md active:scale-[0.98] disabled:opacity-50",
  
  link: "bg-transparent text-primary-700 underline underline-offset-2 hover:opacity-80 p-0 h-auto min-w-0 disabled:opacity-50",
  
  fab: "fixed z-40 right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+16px)] h-14 w-14 rounded-full shadow-lg bg-teal-600 text-white hover:bg-teal-600/90 active:scale-[0.96] disabled:opacity-50"
};

const sizeVariants = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-[15px]", 
  lg: "h-12 px-6 text-base"
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    children,
    ...props
  }, ref) => {
    const isReduced = useReducedMotion();
    
    const buttonClass = cn(
      buttonVariants.base,
      buttonVariants[variant],
      size !== 'md' && sizeVariants[size],
      fullWidth && "w-full",
      isReduced && "active:scale-100", // Remove scale animation if reduced motion
      className
    );

    const content = (
      <>
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        {!loading && leftIcon && (
          <span className="flex-shrink-0">{leftIcon}</span>
        )}
        {children && (
          <span className={loading ? "opacity-70" : ""}>{children}</span>
        )}
        {!loading && rightIcon && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </>
    );

    if (variant === 'fab' || !isReduced) {
      return (
        <motion.button
          ref={ref}
          className={buttonClass}
          disabled={loading || disabled}
          whileTap={!isReduced && !loading && !disabled ? { scale: variant === 'fab' ? 0.96 : 0.98 } : undefined}
          whileHover={!isReduced && !loading && !disabled ? { scale: variant === 'fab' ? 1.05 : 1.01 } : undefined}
          {...props}
        >
          {content}
        </motion.button>
      );
    }

    return (
      <button
        ref={ref}
        className={buttonClass}
        disabled={loading || disabled}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';