import React from 'react';

interface HexagonLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function HexagonLogo({ size = 'md', className = '' }: HexagonLogoProps) {
  const sizeClasses = {
    sm: 'w-6 h-5',
    md: 'w-15 h-13',
    lg: 'w-20 h-17'
  };

  return (
    <div 
      className={`${sizeClasses[size]} bg-gradient-to-br from-sihat-blue to-sihat-teal ${className}`}
      style={{
        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)'
      }}
      data-testid="hexagon-logo"
    >
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-white font-bold text-lg">S</span>
      </div>
    </div>
  );
}
