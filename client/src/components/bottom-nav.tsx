import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, BookOpen, MessageCircle, User } from 'lucide-react';
import HexagonLogo from './hexagon-logo';

export default function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { path: '/patient', icon: Home, label: 'Home' },
    { path: '/patient/education', icon: BookOpen, label: 'Edukasi' },
    { path: '/sihat', icon: null, label: 'Sihat', isSpecial: true },
    { path: '/patient/complaints', icon: MessageCircle, label: 'Keluhan' },
    { path: '/patient/profile', icon: User, label: 'Profil' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 md:hidden z-50">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <button 
                className={`flex flex-col items-center space-y-1 py-2 px-3 min-h-[44px] transition-colors ${
                  isActive ? 'text-sihat-blue' : 'text-slate-400'
                }`}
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
