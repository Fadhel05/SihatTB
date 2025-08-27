import * as React from "react";

export interface PressableOptions {
  debounceMs?: number;
  onPress?: (event: React.MouseEvent) => void | Promise<void>;
  disabled?: boolean;
}

export function usePressable({ 
  debounceMs = 300, 
  onPress, 
  disabled = false 
}: PressableOptions) {
  const [isPending, setIsPending] = React.useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout>();

  const handlePress = React.useCallback(async (event: React.MouseEvent) => {
    if (disabled || isPending || !onPress) return;

    setIsPending(true);
    
    try {
      await onPress(event);
    } finally {
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Debounce the unlock
      timeoutRef.current = setTimeout(() => {
        setIsPending(false);
      }, debounceMs);
    }
  }, [onPress, disabled, isPending, debounceMs]);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    isPending,
    handlePress,
    isDisabled: disabled || isPending
  };
}

export interface PressableProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  onPress?: (event: React.MouseEvent) => void | Promise<void>;
  disabled?: boolean;
  debounceMs?: number;
  as?: keyof JSX.IntrinsicElements;
}

export function Pressable({ 
  children, 
  onPress, 
  disabled = false, 
  debounceMs = 300,
  as: Component = 'div',
  ...props 
}: PressableProps) {
  const { isPending, handlePress, isDisabled } = usePressable({
    onPress,
    disabled,
    debounceMs
  });

  return (
    <Component
      {...props}
      onClick={handlePress}
      style={{
        pointerEvents: isDisabled ? 'none' : 'auto',
        opacity: isDisabled ? 0.5 : 1,
        ...props.style
      }}
    >
      {children}
    </Component>
  );
}