import React from 'react';
import logoUrl from '@assets/logo sihat_1756214582354.png';

interface HexagonLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function HexagonLogo({ size = 'md', className = '' }: HexagonLogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className={`${sizeClasses[size]} ${className}`} data-testid="hexagon-logo">
      <img 
        src={logoUrl} 
        alt="SihatTB Logo" 
        className="w-full h-full object-contain"
      />
    </div>
  );
}
