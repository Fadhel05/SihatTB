import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "btn-press inline-flex items-center justify-center gap-2 rounded-xl h-11 px-4 min-w-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        solid: "shadow-sm",
        outline: "border border-black/10 bg-white",
        ghost: "bg-transparent",
        link: "underline underline-offset-2",
        fab: "icon-chip fixed right-4 bottom-[calc(env(safe-area-inset-bottom,0)+16px)] h-14 w-14 rounded-full z-40"
      },
      size: {
        md: "h-11 px-4",
        lg: "h-12 px-6 text-base"
      }
    },
    defaultVariants: {
      variant: "solid",
      size: "md"
    }
  }
);

interface LoadingSpinnerProps {
  className?: string;
}

function LoadingSpinner({ className }: LoadingSpinnerProps) {
  return (
    <svg 
      className={cn("animate-spin h-5 w-5 icon-guard", className)}
      fill="none" 
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  ariaLabel?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    asChild = false, 
    loading = false,
    disabled,
    leftIcon,
    rightIcon,
    ariaLabel,
    children,
    onClick,
    ...props 
  }, ref) => {
    const [isPressed, setIsPressed] = React.useState(false);
    const [clickLocked, setClickLocked] = React.useState(false);
    
    const Comp = asChild ? Slot : "button";
    
    const isDisabled = disabled || loading || clickLocked;

    const handleClick = React.useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled || !onClick) return;
      
      // Prevent double-click/submit
      setClickLocked(true);
      
      try {
        await onClick(e);
      } finally {
        // Debounce unlock
        setTimeout(() => setClickLocked(false), 300);
      }
    }, [onClick, isDisabled]);

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseLeave = () => setIsPressed(false);

    // Ensure icons have proper visibility
    const renderIcon = (icon: React.ReactNode) => {
      if (React.isValidElement(icon)) {
        return React.cloneElement(icon as React.ReactElement, {
          className: cn("icon-guard", (icon as React.ReactElement).props?.className)
        });
      }
      return icon;
    };

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={isDisabled}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        aria-label={ariaLabel}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!isDisabled) {
              handleClick(e as any);
            }
          }
        }}
        {...props}
      >
        {loading && <LoadingSpinner />}
        {!loading && leftIcon && renderIcon(leftIcon)}
        {children}
        {!loading && rightIcon && renderIcon(rightIcon)}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };