import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState, useCallback } from 'react';

interface BackButtonProps {
  fallbackPath?: string;
  className?: string;
  variant?: 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  onBack?: () => void;
}

export function BackButton({ 
  fallbackPath, 
  className = '',
  variant = 'white',
  size = 'md',
  onBack
}: BackButtonProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [canGoBack, setCanGoBack] = useState(false);

  const checkHistory = useCallback(() => {
    // More reliable history detection
    const hasReferrer = document.referrer && 
      document.referrer.includes(window.location.origin) && 
      document.referrer !== window.location.href;
    const hasNavigation = window.history.length > 1;
    const hasSessionHistory = Boolean(sessionStorage.getItem('navigationHistory'));
    
    setCanGoBack(hasReferrer || hasNavigation || hasSessionHistory);
  }, []);

  useEffect(() => {
    checkHistory();
    
    // Store navigation history in session
    const currentHistory = sessionStorage.getItem('navigationHistory');
    if (!currentHistory) {
      sessionStorage.setItem('navigationHistory', '1');
    } else {
      const count = parseInt(currentHistory) + 1;
      sessionStorage.setItem('navigationHistory', count.toString());
    }
    
    const handlePopState = () => {
      checkHistory();
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [checkHistory]);

  const handleBack = useCallback(() => {
    // Call custom onBack handler if provided
    if (onBack) {
      onBack();
      return;
    }

    try {
      if (canGoBack) {
        // Decrement navigation history
        const currentHistory = sessionStorage.getItem('navigationHistory');
        if (currentHistory) {
          const count = Math.max(1, parseInt(currentHistory) - 1);
          sessionStorage.setItem('navigationHistory', count.toString());
        }
        window.history.back();
      } else {
        // Fallback to role-based root or specified path
        const defaultPath = fallbackPath || (user?.role === 'doctor' ? '/doctor' : '/patient');
        setLocation(defaultPath);
      }
    } catch (error) {
      console.warn('Navigation error:', error);
      // Fallback in case of any navigation errors
      const defaultPath = fallbackPath || (user?.role === 'doctor' ? '/doctor' : '/patient');
      setLocation(defaultPath);
    }
  }, [canGoBack, fallbackPath, user?.role, setLocation, onBack]);

  // Define styling variants
  const variantStyles = {
    white: 'text-white hover:bg-white/20',
    dark: 'text-slate-600 hover:bg-slate-100'
  };

  const sizeStyles = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10', 
    lg: 'h-12 w-12'
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleBack}
      className={`transition-all duration-200 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      data-testid="button-back"
      title={canGoBack ? 'Kembali ke halaman sebelumnya' : 'Kembali ke dashboard'}
      aria-label={canGoBack ? 'Kembali ke halaman sebelumnya' : 'Kembali ke dashboard'}
    >
      <ArrowLeft className={iconSizes[size]} />
    </Button>
  );
}