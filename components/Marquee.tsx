import React, { memo, useState, useEffect } from 'react';

interface MarqueeProps {
  text: string;
  className?: string;
  textSize?: string;
  reverse?: boolean;
  theme?: 'dark' | 'light';
  currentScroll?: number;
  separatorColor?: string;
}

export const Marquee: React.FC<MarqueeProps> = memo(({ 
  text, 
  className = '', 
  textSize = "text-2xl md:text-4xl",
  reverse = false,
  theme = 'dark',
  currentScroll = 0,
  separatorColor = "text-brand-teal"
}) => {
  const strokeClass = theme === 'light' ? 'stroke-text-dark' : 'stroke-text';
  const strokeColor = theme === 'light'
    ? 'rgb(var(--color-ui-ink))'
    : 'rgb(var(--color-brand-silver))';
  
  // Detect mobile for speed adjustment
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Initial check
    checkMobile();
    
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate transformation based on scroll
  // Faster speed on mobile to ensure text travels enough distance on short scrolls
  const baseSpeed = isMobile ? 0.15 : 0.05; 
  const direction = reverse ? 1 : -1;
  const translateX = currentScroll * baseSpeed * direction;

  const content = (
    <div className="flex items-center gap-8 shrink-0 px-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <React.Fragment key={i}>
          <span 
            className={`font-mono font-bold uppercase text-transparent ${strokeClass} opacity-30 ${textSize} whitespace-nowrap`} 
            style={{ WebkitTextStroke: `1px ${strokeColor}` }}
          >
            {text} 
          </span>
          <span className={`${separatorColor} text-xl`}>+++</span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className={`relative flex overflow-hidden py-4 z-20 select-none pointer-events-none ${className}`}>
      {/* 
         We offset by -50% initially to center the content strip, then apply scroll translation.
         We repeat content twice to ensure coverage.
      */}
      <div 
        className="flex w-max"
        style={{ transform: `translateX(calc(-10% + ${translateX}px))` }} 
      >
        {content}
        {content}
      </div>
    </div>
  );
});
