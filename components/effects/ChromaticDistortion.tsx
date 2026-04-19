import React from 'react';
import { useMousePosition } from '../../context/MouseContext';

// SVG filters for chromatic aberration effect
// These create the RGB channel splitting effect seen on lusion.co
export const ChromaticDistortionFilters: React.FC = () => {
  const { position, isMoving } = useMousePosition();

  // Calculate dynamic offset based on mouse velocity and position
  const baseOffset = isMoving ? 3 : 1;
  const velocityMultiplier = Math.min(Math.abs(position.velocityX) + Math.abs(position.velocityY), 20) / 10;
  const dynamicOffset = baseOffset + velocityMultiplier;

  return (
    <svg className="absolute w-0 h-0 overflow-hidden" aria-hidden="true">
      <defs>
        {/* Chromatic Aberration Filter - Static version */}
        <filter id="chromatic-static" colorInterpolationFilters="sRGB">
          <feOffset in="SourceGraphic" dx="2" dy="0" result="red-shifted" />
          <feOffset in="SourceGraphic" dx="-2" dy="0" result="blue-shifted" />
          <feColorMatrix
            in="red-shifted"
            type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            result="red-channel"
          />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            result="green-channel"
          />
          <feColorMatrix
            in="blue-shifted"
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 1 0"
            result="blue-channel"
          />
          <feBlend in="red-channel" in2="green-channel" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue-channel" mode="screen" />
        </filter>

        {/* Chromatic Aberration Filter - Dynamic/Hover version */}
        <filter id="chromatic-dynamic" colorInterpolationFilters="sRGB">
          <feOffset in="SourceGraphic" dx={dynamicOffset} dy={dynamicOffset * 0.3} result="red-shifted" />
          <feOffset in="SourceGraphic" dx={-dynamicOffset} dy={-dynamicOffset * 0.3} result="blue-shifted" />
          <feColorMatrix
            in="red-shifted"
            type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0.8 0"
            result="red-channel"
          />
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            result="green-channel"
          />
          <feColorMatrix
            in="blue-shifted"
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 0.8 0"
            result="blue-channel"
          />
          <feBlend in="red-channel" in2="green-channel" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue-channel" mode="screen" />
        </filter>

        {/* Displacement Map Filter for cursor ripple effect */}
        <filter id="displacement-ripple" x="-50%" y="-50%" width="200%" height="200%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.01"
            numOctaves="2"
            result="noise"
            seed="1"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={isMoving ? 15 : 5}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Glass/Refraction distortion */}
        <filter id="glass-distortion" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.02 0.03"
            numOctaves="3"
            result="turbulence"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turbulence"
            scale={8}
            xChannelSelector="R"
            yChannelSelector="B"
          />
        </filter>

        {/* Blur + Chromatic for glow effects */}
        <filter id="chromatic-glow" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
          <feOffset in="blur" dx="4" dy="0" result="red-shifted" />
          <feOffset in="blur" dx="-4" dy="0" result="blue-shifted" />
          <feColorMatrix
            in="red-shifted"
            type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0.6 0"
            result="red-channel"
          />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 0.8 0"
            result="green-channel"
          />
          <feColorMatrix
            in="blue-shifted"
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 0.6 0"
            result="blue-channel"
          />
          <feBlend in="red-channel" in2="green-channel" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue-channel" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
};

// Wrapper component that applies chromatic effect on hover
interface ChromaticWrapperProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'subtle' | 'medium' | 'strong';
  activeOnHover?: boolean;
}

export const ChromaticWrapper: React.FC<ChromaticWrapperProps> = ({
  children,
  className = '',
  intensity = 'medium',
  activeOnHover = true,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const filterMap = {
    subtle: 'url(#chromatic-static)',
    medium: 'url(#chromatic-dynamic)',
    strong: 'url(#chromatic-glow)',
  };

  return (
    <div
      className={`transition-all duration-300 ${className}`}
      style={{
        filter: activeOnHover && isHovered ? filterMap[intensity] : 'none',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
    </div>
  );
};
