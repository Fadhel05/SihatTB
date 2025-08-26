import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Mic } from 'lucide-react';
import { cn } from '@/lib/utils';
import { triggerHaptic, useReducedMotion } from '@/styles/motion';
import { useToast } from '@/hooks/use-toast';
import { SihatGuide } from './SihatGuide';

interface SihatFabProps {
  hideOnModal?: boolean;
  className?: string;
}

export function SihatFab({ hideOnModal = false, className }: SihatFabProps) {
  const [showGuide, setShowGuide] = useState(false);
  const isReduced = useReducedMotion();
  const { toast } = useToast();

  // Platform detection
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                (window.navigator as any).standalone === true;

  // Standardized ChatGPT URL for GPT-5 o1 model with voice mode
  const chatgptUrl = 'https://chatgpt.com/?model=o1&voice=shimmer';
  const iosShortcutUrl = 'shortcuts://run-shortcut?name=ChatGPT%20Voice%20Mode';

  const handleClick = async () => {
    if (!isReduced) {
      triggerHaptic('medium');
    }

    // Show loading toast
    toast({
      title: "Membuka Sihat Voice...",
      description: "Menghubungkan ke ChatGPT Voice Mode",
      duration: 2000,
    });

    // iOS with Shortcuts priority
    if (isIOS) {
      try {
        // Try to open iOS Shortcut first
        const shortcutOpened = window.open(iosShortcutUrl, '_self');
        
        // Fallback to web ChatGPT after delay if shortcut doesn't work
        setTimeout(() => {
          try {
            const webOpened = window.open(chatgptUrl, '_blank', 'noopener,noreferrer');
            if (!webOpened) {
              // If popup blocked, use same tab
              window.location.href = chatgptUrl;
            }
          } catch (error) {
            // Final fallback for iOS
            window.location.href = chatgptUrl;
          }
        }, 1500);
        
        return;
      } catch (error) {
        console.log('iOS Shortcuts not available, using web fallback');
      }
    }

    // Direct web ChatGPT for all other cases
    try {
      // First try opening in new tab
      const opened = window.open(chatgptUrl, '_blank', 'noopener,noreferrer');
      
      if (!opened || opened.closed || typeof opened.closed === 'undefined') {
        // Popup blocked - show user instruction and open in same tab
        toast({
          title: "Popup Diblokir",
          description: "Membuka ChatGPT di tab yang sama...",
          duration: 3000,
        });
        
        setTimeout(() => {
          window.location.href = chatgptUrl;
        }, 1000);
      } else {
        // Successfully opened in new tab
        toast({
          title: "ChatGPT Voice Mode Terbuka",
          description: "Klik ikon mikrofon di ChatGPT untuk memulai percakapan suara.",
          duration: 4000,
        });
      }
    } catch (error) {
      // Ultimate fallback - open in same tab
      console.error('Error opening ChatGPT:', error);
      toast({
        title: "Membuka ChatGPT...",
        description: "Mengarahkan ke ChatGPT Voice Mode",
        duration: 2000,
      });
      
      setTimeout(() => {
        window.location.href = chatgptUrl;
      }, 500);
    }
  };

  const variants = isReduced ? {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    tap: { opacity: 0.8 }
  } : {
    initial: { scale: 0, opacity: 0 },
    animate: { 
      scale: 1, 
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
        delay: 0.2
      }
    },
    tap: { 
      scale: 0.92,
      transition: { duration: 0.1 }
    },
    hover: {
      scale: 1.05,
      transition: { duration: 0.2 }
    }
  };

  if (hideOnModal) {
    return null;
  }

  return (
    <>
      <motion.button
        variants={variants}
        initial="initial"
        animate="animate"
        whileTap="tap"
        whileHover={!isReduced ? "hover" : undefined}
        onClick={handleClick}
        className={cn(
          // Base positioning with iOS safe area
          'fixed z-40',
          'bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] right-5',
          // Size - 60-64px as specified
          'w-16 h-16',
          // Styling
          'bg-gradient-to-br from-sihat-blue to-sihat-teal',
          'hover:from-sihat-dark-blue hover:to-sihat-blue',
          'text-white rounded-full',
          'shadow-xl border-2 border-white/20',
          'backdrop-blur-sm',
          // Accessibility - 44px minimum tap target
          'min-h-[44px] min-w-[44px]',
          'flex items-center justify-center',
          // Focus ring
          'focus:outline-none focus:ring-4 focus:ring-sihat-blue/40',
          // Custom transitions
          'transition-all duration-200',
          className
        )}
        aria-label="Sihat — buka ChatGPT Voice"
        data-testid="fab-sihat-voice"
      >
        {isIOS ? (
          <Mic className="w-6 h-6" />
        ) : (
          <Sparkles className="w-6 h-6" />
        )}
      </motion.button>

      {/* Guide Modal */}
      <SihatGuide 
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        isIOS={isIOS}
        shortcutUrl={iosShortcutUrl}
      />
    </>
  );
}