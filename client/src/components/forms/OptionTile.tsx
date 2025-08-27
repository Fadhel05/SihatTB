import React from 'react';
import { cn } from '@/lib/utils';

interface OptionTileProps {
  id: string;
  type: 'radio' | 'checkbox';
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string, checked: boolean) => void;
  label: string;
  icon?: React.ComponentType<any>;
  iconColor?: string;
  disabled?: boolean;
  className?: string;
  'data-testid'?: string;
}

export function OptionTile({
  id,
  type,
  name,
  value,
  checked,
  onChange,
  label,
  icon: Icon,
  iconColor = 'text-slate-500',
  disabled = false,
  className,
  'data-testid': testId,
}: OptionTileProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(value, e.target.checked);
  };

  return (
    <div className={cn('relative', className)}>
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className="sr-only peer"
        data-testid={testId}
      />
      <label 
        htmlFor={id}
        className={cn(
          // Base styles
          'block rounded-xl border border-black/10 bg-white px-4 py-3 cursor-pointer select-none',
          // Touch target (minimum 44px height)
          'min-h-[44px]',
          // Transitions
          'transition-[box-shadow,transform,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
          // Focus states
          'peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-sihat-blue/40 peer-focus-visible:border-sihat-blue',
          // Active/pressed state
          'peer-active:scale-[0.98]',
          // Checked state
          'peer-checked:border-sihat-blue peer-checked:bg-sihat-blue/5',
          // Hover state
          'hover:bg-slate-50 hover:border-slate-300',
          // Disabled state
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          // Reduced motion
          '@media (prefers-reduced-motion: reduce) { transition: none !important; transform: none !important; }'
        )}
      >
        <span className="inline-flex items-center gap-3 w-full">
          {Icon && (
            <span className={cn(
              'icon-chip flex-shrink-0',
              'rounded-full p-2',
              'bg-black/4 border border-black/8',
              'peer-checked:bg-sihat-blue/10 peer-checked:border-sihat-blue/20'
            )}>
              <Icon className={cn('w-5 h-5 icon-guard', iconColor)} />
            </span>
          )}
          <span className="text-slate-800 font-medium flex-1">{label}</span>
          {/* Custom radio/checkbox indicator */}
          <span className={cn(
            'flex-shrink-0 w-5 h-5 rounded-full border-2 transition-colors duration-150',
            type === 'checkbox' && 'rounded-md',
            checked 
              ? 'border-sihat-blue bg-sihat-blue' 
              : 'border-slate-300 bg-white',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-sihat-blue/40'
          )}>
            {checked && (
              <span className={cn(
                'block w-full h-full rounded-full bg-white',
                type === 'radio' && 'scale-50',
                type === 'checkbox' && 'scale-75 rounded-sm'
              )} />
            )}
          </span>
        </span>
      </label>
    </div>
  );
}

interface OptionGroupProps {
  children: React.ReactNode;
  role?: 'radiogroup' | 'group';
  'aria-labelledby'?: string;
  className?: string;
}

export function OptionGroup({ 
  children, 
  role = 'radiogroup',
  'aria-labelledby': ariaLabelledBy,
  className 
}: OptionGroupProps) {
  return (
    <div 
      role={role}
      aria-labelledby={ariaLabelledBy}
      className={cn('space-y-3', className)}
    >
      {children}
    </div>
  );
}