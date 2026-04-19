import React, { useRef, useEffect, useState } from 'react';
import { useMousePosition } from '../../context/MouseContext';

interface CursorDistortionLayerProps {
  // Size of the distortion effect area
  size?: number;
  // Intensity of the RGB split (0-1)
  intensity?: number;
  // Whether the effect is active
  enabled?: boolean;
  // Z-index for layering
  zIndex?: number;
}

export const CursorDistortionLayer: React.FC<CursorDistortionLayerProps> = ({
  size = 300,
  intensity = 0.5,
  enabled = true,
  zIndex = 50,
}) => {
  const { position, isMoving } = useMousePosition();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Track smooth position for fluid animation
  const smoothPosition = useRef({ x: 0, y: 0 });
  const targetPosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    targetPosition.current = { x: position.x, y: position.y };
  }, [position.x, position.y]);

  useEffect(() => {
    if (!enabled || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      // Smooth interpolation
      const lerp = 0.1;
      smoothPosition.current.x += (targetPosition.current.x - smoothPosition.current.x) * lerp;
      smoothPosition.current.y += (targetPosition.current.y - smoothPosition.current.y) * lerp;

      const { x, y } = smoothPosition.current;
      const currentIntensity = isMoving ? intensity * 1.5 : intensity;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Create radial gradient for the distortion area
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);

      // RGB split effect - offset circles for each channel
      const offset = currentIntensity * 20;
      const time = Date.now() * 0.001;

      // Draw subtle RGB split circles
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = currentIntensity * 0.3;

      // Red channel - offset to top-right
      gradient.addColorStop(0, `rgba(255, 50, 50, ${currentIntensity * 0.4})`);
      gradient.addColorStop(0.5, `rgba(255, 50, 50, ${currentIntensity * 0.15})`);
      gradient.addColorStop(1, 'rgba(255, 50, 50, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + offset + Math.sin(time) * 5, y - offset * 0.5, size, 0, Math.PI * 2);
      ctx.fill();

      // Green channel - centered
      const greenGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 0.9);
      greenGradient.addColorStop(0, `rgba(50, 255, 100, ${currentIntensity * 0.3})`);
      greenGradient.addColorStop(0.5, `rgba(50, 255, 100, ${currentIntensity * 0.1})`);
      greenGradient.addColorStop(1, 'rgba(50, 255, 100, 0)');
      ctx.fillStyle = greenGradient;
      ctx.beginPath();
      ctx.arc(x, y + Math.cos(time * 1.3) * 3, size * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Blue channel - offset to bottom-left
      const blueGradient = ctx.createRadialGradient(x - offset, y + offset * 0.5, 0, x - offset, y + offset * 0.5, size);
      blueGradient.addColorStop(0, `rgba(50, 100, 255, ${currentIntensity * 0.4})`);
      blueGradient.addColorStop(0.5, `rgba(50, 100, 255, ${currentIntensity * 0.15})`);
      blueGradient.addColorStop(1, 'rgba(50, 100, 255, 0)');
      ctx.fillStyle = blueGradient;
      ctx.beginPath();
      ctx.arc(x - offset - Math.sin(time * 0.7) * 5, y + offset * 0.5, size, 0, Math.PI * 2);
      ctx.fill();

      // Cyan accent ring
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = currentIntensity * 0.2;
      ctx.strokeStyle = `rgba(0, 224, 255, ${currentIntensity * 0.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.4 + Math.sin(time * 2) * 10, 0, Math.PI * 2);
      ctx.stroke();

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [enabled, size, intensity, isMoving, dimensions]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      width={dimensions.width}
      height={dimensions.height}
      className="fixed inset-0 pointer-events-none mix-blend-screen"
      style={{ zIndex }}
      aria-hidden="true"
    />
  );
};

// Lightweight version using CSS only (better performance)
export const CursorGlowLayer: React.FC<{
  enabled?: boolean;
  zIndex?: number;
}> = ({ enabled = true, zIndex = 45 }) => {
  const { position, isMoving } = useMousePosition();
  const [smoothPos, setSmoothPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const lerp = 0.08;
    let animationId: number;

    const animate = () => {
      setSmoothPos(prev => ({
        x: prev.x + (position.x - prev.x) * lerp,
        y: prev.y + (position.y - prev.y) * lerp,
      }));
      animationId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationId);
  }, [position.x, position.y]);

  if (!enabled) return null;

  const baseSize = isMoving ? 400 : 300;

  return (
    <div
      className="fixed pointer-events-none transition-opacity duration-500"
      style={{
        zIndex,
        left: smoothPos.x - baseSize / 2,
        top: smoothPos.y - baseSize / 2,
        width: baseSize,
        height: baseSize,
        opacity: 0.6,
      }}
      aria-hidden="true"
    >
      {/* Red channel */}
      <div
        className="absolute inset-0 rounded-full mix-blend-screen transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(255,80,80,0.3) 0%, rgba(255,80,80,0) 70%)',
          transform: `translate(${isMoving ? 15 : 8}px, ${isMoving ? -8 : -4}px)`,
        }}
      />
      {/* Green channel */}
      <div
        className="absolute inset-0 rounded-full mix-blend-screen transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(80,255,120,0.25) 0%, rgba(80,255,120,0) 65%)',
          transform: 'translate(0px, 0px)',
        }}
      />
      {/* Blue channel */}
      <div
        className="absolute inset-0 rounded-full mix-blend-screen transition-all duration-300"
        style={{
          background: 'radial-gradient(circle, rgba(80,120,255,0.3) 0%, rgba(80,120,255,0) 70%)',
          transform: `translate(${isMoving ? -15 : -8}px, ${isMoving ? 8 : 4}px)`,
        }}
      />
      {/* Teal accent */}
      <div
        className="absolute inset-0 rounded-full mix-blend-screen"
        style={{
          background: 'radial-gradient(circle, rgba(1,127,122,0.15) 0%, rgba(1,127,122,0) 50%)',
        }}
      />
    </div>
  );
};
