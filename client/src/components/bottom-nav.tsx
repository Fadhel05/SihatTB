import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, BookOpen, MessageCircle, User, LucideIcon } from 'lucide-react';
import HexagonLogo from './hexagon-logo';

interface NavItem {
  path: string | null;
  icon: LucideIcon | null;
  label: string;
  isSpecial?: boolean;
  onClick?: () => void;
}

export default function BottomNav() {
  const [location] = useLocation();

  const handleSihatClick = () => {
    // Check if iOS Shortcuts app is available
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);
    
    if (isIOS && isSafari) {
      // Try to open iOS Shortcuts first
      const shortcutURL = 'shortcuts://run-shortcut?name=ChatGPT%20Voice%20Mode';
      window.location.href = shortcutURL;
      
      // Fallback to web ChatGPT after a short delay if shortcut doesn't work
      setTimeout(() => {
        window.open('https://chatgpt.com/?model=gpt-4o-audio-preview&voice=shimmer', '_blank');
      }, 1000);
    } else {
      // Direct web fallback for non-iOS devices
      window.open('https://chatgpt.com/?model=gpt-4o-audio-preview&voice=shimmer', '_blank');
    }

    // Add haptic feedback for mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  const navItems: NavItem[] = [
    { path: '/patient', icon: Home, label: 'Home' },
    { path: '/patient/education', icon: BookOpen, label: 'Edukasi' },
    { path: null, icon: null, label: 'Sihat', isSpecial: true, onClick: handleSihatClick },
    { path: '/patient/complaints', icon: MessageCircle, label: 'Keluhan' },
    { path: '/patient/profile', icon: User, label: 'Profil' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 md:hidden z-50">
      <div className="flex items-center justify-around">
        {navItems.map((item, index) => {
          const isActive = location === item.path;
          
          // Special handling for Sihat button
          if (item.onClick) {
            return (
              <button
                key={`${item.label}-${index}`}
                onClick={item.onClick}
                className="flex flex-col items-center space-y-1 py-2 px-3 min-h-[44px] transition-colors text-[#000000] cursor-pointer"
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                {item.isSpecial ? (
                  <HexagonLogo size="sm" />
                ) : item.icon && (
                  <item.icon className="w-5 h-5" />
                )}
                <span className="text-xs font-medium text-[#07080a]">{item.label}</span>
              </button>
            );
          }
          
          // Regular navigation items
          return (
            <Link key={item.path} href={item.path!}>
              <button 
                className="flex flex-col items-center space-y-1 py-2 px-3 min-h-[44px] transition-colors text-[#000000]"
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                {item.isSpecial ? (
                  <HexagonLogo size="sm" />
                ) : item.icon && (
                  <item.icon className="w-5 h-5" />
                )}
                <span className="text-xs font-medium text-[#07080a]">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
