import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/styles/motion';

export interface RadioCardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  value: string;
}

export const RadioCard = React.forwardRef<HTMLButtonElement, RadioCardProps>(
  ({ 
    className,
    selected = false,
    icon,
    title,
    description,
    disabled = false,
    ...props
  }, ref) => {
    const isReduced = useReducedMotion();
    
    const cardClass = cn(
      "w-full p-4 rounded-xl border text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 disabled:pointer-events-none disabled:opacity-50",
      selected 
        ? "border-primary-300 bg-primary-50 shadow-sm" 
        : "bg-white border-primary-100 hover:bg-primary-50/60 hover:border-primary-200 shadow-sm hover:shadow-md",
      !isReduced && "active:scale-[0.99]",
      className
    );

    const iconClass = cn(
      "w-6 h-6 flex-shrink-0 transition-colors duration-150",
      selected 
        ? "text-primary-700" 
        : "text-primary-600"
    );

    const content = (
      <div className="flex items-start gap-3">
        {icon && (
          <div className={cn(
            "p-2 rounded-full border transition-all duration-150",
            selected 
              ? "bg-primary-600 text-white border-primary-600"
              : "bg-primary-50 text-primary-600 border-primary-100"
          )}>
            <div className={iconClass}>
              {icon}
            </div>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className={cn(
            "font-medium text-slate-800 transition-colors duration-150",
            selected && "text-primary-900"
          )}>
            {title}
          </p>
          {description && (
            <p className="text-sm text-slate-600 mt-1">
              {description}
            </p>
          )}
        </div>
        {/* Selection indicator */}
        <div className={cn(
          "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-150",
          selected 
            ? "border-primary-600 bg-primary-600" 
            : "border-primary-200"
        )}>
          {selected && (
            <div className="w-2 h-2 rounded-full bg-white" />
          )}
        </div>
      </div>
    );

    if (!isReduced) {
      return (
        <motion.button
          ref={ref}
          className={cardClass}
          disabled={disabled}
          aria-pressed={selected}
          whileTap={!disabled ? { scale: 0.99 } : undefined}
          whileHover={!disabled && !selected ? { scale: 1.01 } : undefined}
          {...props}
        >
          {content}
        </motion.button>
      );
    }

    return (
      <button
        ref={ref}
        className={cardClass}
        disabled={disabled}
        aria-pressed={selected}
        {...props}
      >
        {content}
      </button>
    );
  }
);

RadioCard.displayName = 'RadioCard';