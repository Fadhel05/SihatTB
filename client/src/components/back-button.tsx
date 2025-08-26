import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface BackButtonProps {
  fallbackPath?: string;
  className?: string;
}

export function BackButton({ fallbackPath, className = '' }: BackButtonProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const handleBack = () => {
    // Try to go back in history
    if (window.history.length > 1) {
      window.history.back();
    } else {
      // Fallback to role-based root or specified path
      const defaultPath = fallbackPath || (user?.role === 'doctor' ? '/doctor' : '/patient');
      setLocation(defaultPath);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleBack}
      className={`text-white hover:bg-white/20 ${className}`}
      data-testid="button-back"
    >
      <ArrowLeft className="h-5 w-5" />
    </Button>
  );
}