import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';

interface BackButtonProps {
  fallbackPath?: string;
  className?: string;
}

export function BackButton({ fallbackPath, className = '' }: BackButtonProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    // Check if we can go back in history
    // Use a more reliable method to check navigation history
    const checkHistory = () => {
      // Check if there's a referrer or if we've navigated within the app
      const hasReferrer = document.referrer && document.referrer.includes(window.location.origin);
      const hasHistoryState = window.history.state !== null;
      setCanGoBack(hasReferrer || hasHistoryState || window.history.length > 1);
    };
    
    checkHistory();
    
    // Listen for navigation changes
    const handlePopState = () => {
      checkHistory();
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleBack = () => {
    try {
      if (canGoBack) {
        window.history.back();
      } else {
        // Fallback to role-based root or specified path
        const defaultPath = fallbackPath || (user?.role === 'doctor' ? '/doctor' : '/patient');
        setLocation(defaultPath);
      }
    } catch (error) {
      // Fallback in case of any navigation errors
      const defaultPath = fallbackPath || (user?.role === 'doctor' ? '/doctor' : '/patient');
      setLocation(defaultPath);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleBack}
      className={`text-white hover:bg-white/20 transition-colors ${className}`}
      data-testid="button-back"
      title={canGoBack ? 'Kembali ke halaman sebelumnya' : 'Kembali ke dashboard'}
    >
      <ArrowLeft className="h-5 w-5" />
    </Button>
  );
}