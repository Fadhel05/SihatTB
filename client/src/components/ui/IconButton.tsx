import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  ariaLabel: string; // Required for accessibility
  children: React.ReactNode;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ 
    className, 
    selected = false,
    disabled = false,
    ariaLabel,
    children,
    onClick,
    ...props 
  }, ref) => {
    const [clickLocked, setClickLocked] = React.useState(false);
    
    const isDisabled = disabled || clickLocked;

    const handleClick = React.useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled || !onClick) return;
      
      // Prevent double-click
      setClickLocked(true);
      
      try {
        await onClick(e);
      } finally {
        // Debounce unlock
        setTimeout(() => setClickLocked(false), 300);
      }
    }, [onClick, isDisabled]);

    // Ensure child icons have proper visibility
    const renderChildren = (children: React.ReactNode): React.ReactNode => {
      return React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          // Add icon-guard class to SVG elements
          if (child.type === 'svg' || (child.props && child.props.className?.includes('lucide'))) {
            return React.cloneElement(child as React.ReactElement, {
              className: cn("icon-guard", (child as React.ReactElement).props?.className)
            });
          }
        }
        return child;
      });
    };

    return (
      <button
        ref={ref}
        className={cn(
          "icon-press inline-flex items-center justify-center rounded-xl h-11 w-11 icon-chip",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20",
          "transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
          "active:scale-[0.96] disabled:opacity-50 disabled:pointer-events-none",
          selected && "icon-chip--pressed",
          className
        )}
        disabled={isDisabled}
        onClick={handleClick}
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
        {renderChildren(children)}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton };