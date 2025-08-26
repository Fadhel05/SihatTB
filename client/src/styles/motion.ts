// iOS Motion System - Design Tokens
export const motionTokens = {
  // Duration tokens
  duration: {
    fast: 120, // 120ms - quick micro-interactions
    base: 180, // 180ms - standard transitions
    slow: 240, // 240ms - complex animations
  },

  // Easing curves (iOS-inspired)
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)', // iOS standard easing
    decel: 'cubic-bezier(0, 0, 0, 1)', // Deceleration
    accel: 'cubic-bezier(0.4, 0, 1, 1)', // Acceleration
  },

  // Spring configurations
  spring: {
    soft: { 
      type: 'spring' as const, 
      stiffness: 280, 
      damping: 30,
      mass: 0.8
    },
    snappy: { 
      type: 'spring' as const, 
      stiffness: 360, 
      damping: 28,
      mass: 0.6
    },
    gentle: {
      type: 'spring' as const,
      stiffness: 200,
      damping: 25,
      mass: 1
    }
  },

  // Transform values
  transform: {
    slideOffset: 12, // px
    scalePress: 0.98,
    scaleHover: 1.02,
    parallaxMax: 8, // px
  }
} as const;

// Framer Motion Variants Library
export const motionVariants = {
  // Page transitions (iOS push/pop)
  pageTransition: {
    initial: { 
      x: '100%', 
      opacity: 0 
    },
    animate: { 
      x: 0, 
      opacity: 1,
      transition: {
        duration: motionTokens.duration.base / 1000,
        ease: motionTokens.easing.standard
      }
    },
    exit: { 
      x: '-100%', 
      opacity: 0,
      transition: {
        duration: motionTokens.duration.base / 1000,
        ease: motionTokens.easing.standard
      }
    }
  },

  // Reduced motion alternative (fade only)
  pageTransitionReduced: {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { duration: motionTokens.duration.fast / 1000 }
    },
    exit: { 
      opacity: 0,
      transition: { duration: motionTokens.duration.fast / 1000 }
    }
  },

  // Card interactions
  cardPress: {
    rest: { scale: 1 },
    press: { 
      scale: motionTokens.transform.scalePress,
      transition: { duration: motionTokens.duration.fast / 1000 }
    }
  },

  // List stagger
  listStagger: {
    initial: { opacity: 0, y: motionTokens.transform.slideOffset },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: motionTokens.duration.base / 1000,
        ease: motionTokens.easing.standard
      }
    }
  },

  // Bottom sheet
  bottomSheet: {
    initial: { y: '100%', opacity: 0 },
    animate: { 
      y: 0, 
      opacity: 1,
      transition: motionTokens.spring.soft
    },
    exit: { 
      y: '100%', 
      opacity: 0,
      transition: motionTokens.spring.soft
    }
  },

  // FAB entrance
  fabEntrance: {
    initial: { scale: 0, opacity: 0 },
    animate: { 
      scale: 1, 
      opacity: 1,
      transition: motionTokens.spring.snappy
    }
  },

  // Toast notifications
  toast: {
    initial: { y: -8, opacity: 0 },
    animate: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: motionTokens.duration.fast / 1000,
        ease: motionTokens.easing.decel
      }
    },
    exit: { 
      y: -8, 
      opacity: 0,
      transition: {
        duration: motionTokens.duration.fast / 1000,
        ease: motionTokens.easing.accel
      }
    }
  },

  // Empty state
  emptyState: {
    initial: { opacity: 0, y: 8 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: motionTokens.duration.fast / 1000,
        ease: motionTokens.easing.standard
      }
    }
  },

  // Progress animation
  progressFill: {
    initial: { scaleX: 0 },
    animate: (progress: number) => ({ 
      scaleX: progress / 100,
      transition: {
        duration: motionTokens.duration.base / 1000,
        ease: motionTokens.easing.standard
      }
    })
  }
} as const;

// Reduced motion helper
export const useReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Motion variant helper with reduced motion support
export const getMotionVariant = (variant: keyof typeof motionVariants, reducedFallback?: string) => {
  const isReduced = useReducedMotion();
  
  if (isReduced) {
    // Return reduced motion alternative or simplified version
    if (variant === 'pageTransition') {
      return motionVariants.pageTransitionReduced;
    }
    // For other variants, remove transforms but keep opacity changes
    const original = motionVariants[variant];
    if (typeof original === 'object' && 'animate' in original) {
      return {
        ...original,
        animate: { opacity: 1, transition: { duration: motionTokens.duration.fast / 1000 } }
      };
    }
  }
  
  return motionVariants[variant];
};

// Stagger children helper
export const staggerChildren = (delayMs: number = 50) => ({
  animate: {
    transition: {
      staggerChildren: delayMs / 1000,
      delayChildren: 0.1
    }
  }
});

// Haptic feedback helper (iOS Safari)
export const triggerHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  if (typeof window === 'undefined') return;
  
  // Check for iOS haptic feedback
  if ('vibrate' in navigator) {
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [30]
    };
    navigator.vibrate(patterns[type]);
  }
};

export default motionTokens;