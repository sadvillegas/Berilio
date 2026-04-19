import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../Button';
import { Reveal } from '../Reveal';
import { ContentState } from '../../types';
import { useSmoothCursorParallax } from '../../context/MouseContext';

interface HeroProps {
  smoothScrollY: number;
  content: ContentState;
  onOpenInquiry: (interest?: 'event' | 'music' | 'other') => void;
  scrollToWork: () => void;
  time: string;
  dimensions: string;
}

// --- HERO COMPONENT ---
// The main landing visual. Combines animated parallax backgrounds with key value propositions.
export const Hero: React.FC<HeroProps> = ({
  smoothScrollY,
  content,
  onOpenInquiry,
  scrollToWork,
  time,
  dimensions
}) => {
  const navigate = useNavigate();

  // Smooth cursor parallax with configurable intensity and smoothing factor
  // Lower smoothing = smoother/slower follow, higher = more responsive
  const cursorOffset = useSmoothCursorParallax(25, 0.04);

  return (
    <section className="relative h-screen max-h-screen flex items-center justify-center overflow-hidden bg-neutral-300">

        {/* --- DYNAMIC BACKGROUND LAYERS --- */}
        {/* Now with cursor-reactive parallax for lusion.co style interaction */}
        <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
            {/* Top Right Blob - Teal - Strong cursor reaction */}
            <div
              className="absolute top-[-10%] right-[-10%] w-[40vw] h-[70vh] transition-transform duration-700 ease-out"
              style={{
                transform: `translateY(${smoothScrollY * 0.15}px) translate(${cursorOffset.x * 1.5}px, ${cursorOffset.y * 1.2}px)`
              }}
            >
              <div className="w-full h-full bg-brand-teal opacity-5 mix-blend-multiply animate-float-subtle-slow blur-[2px]"></div>
            </div>

            {/* Dark Orange Note - Shifted Right to 60% - Medium cursor reaction */}
            <div
              className="absolute bottom-[25%] left-[60%] w-[100vw] h-[80vh] transition-transform duration-500 ease-out"
              style={{
                transform: `translateY(${smoothScrollY * 0.1}px) translate(${cursorOffset.x * -0.8}px, ${cursorOffset.y * 0.6}px)`
              }}
            >
              <div className="w-full h-full bg-orange-200 opacity-10 mix-blend-multiply animate-float-subtle"></div>
            </div>

            {/* Darker Orange Note - Shifted Right to 90% */}
            <div
              className="absolute top-[80%] left-[90%] w-[40vw] h-[40vh] transition-transform duration-600 ease-out"
              style={{
                transform: `translateY(${-smoothScrollY * 0.05}px) translate(${cursorOffset.x * 1.2}px, ${cursorOffset.y * -0.5}px)`
              }}
            >
              <div className="w-full h-full bg-orange-900 opacity-10 mix-blend-multiply animate-float-subtle-delayed"></div>
            </div>

            {/* Descending Rectangles - Modified to use Gunmetal Opacity for modulation */}
             <div
              className="absolute bottom-[5%] left-[-5%] w-[30vw] h-[55vh] transition-transform duration-800 ease-out"
              style={{
                transform: `translateY(${-smoothScrollY * 0.02}px) translate(${cursorOffset.x * -1.0}px, ${cursorOffset.y * 0.8}px)`
              }}
            >
              <div className="w-full h-full bg-brand-gunmetal/10 mix-blend-multiply animate-float-subtle"></div>
            </div>

            {/* Lower Left - Orange */}
             <div
              className="absolute bottom-[-5%] left-[5%] w-[35vw] h-[35vh] transition-transform duration-700 ease-out"
              style={{
                transform: `translateY(${-smoothScrollY * 0.05}px) translate(${cursorOffset.x * 0.6}px, ${cursorOffset.y * -1.0}px)`
              }}
            >
              <div className="w-full h-full bg-orange-700 opacity-5 mix-blend-multiply animate-float-subtle-delayed"></div>
            </div>

            {/* Descending Rectangles - Modified to use Gunmetal Opacity for modulation */}
            <div
              className="absolute bottom-[-15%] left-[15%] w-[20vw] h-[35vh] transition-transform duration-500 ease-out"
              style={{
                transform: `translateY(${-smoothScrollY * 0.08}px) translate(${cursorOffset.x * -0.4}px, ${cursorOffset.y * 0.3}px)`
              }}
            >
              <div className="w-full h-full bg-brand-gunmetal/10 mix-blend-multiply animate-float-subtle"></div>
            </div>

            {/* Floating Top Left - Cyan Accent - Strong inverse cursor reaction */}
            <div
              className="absolute top-[-5%] left-[-5%] w-[20vw] h-[30vh] transition-transform duration-900 ease-out"
              style={{
                transform: `translateY(${smoothScrollY * 0.2}px) translate(${cursorOffset.x * -1.8}px, ${cursorOffset.y * -1.5}px)`
              }}
            >
              <div className="w-full h-full bg-brand-teal/10 opacity-10 mix-blend-multiply animate-float-subtle-slow blur-[1px]"></div>
            </div>

            {/* Mid Right Background - Neutral */}
            <div
              className="absolute top-[40%] right-[-15%] w-[30vw] h-[200vh] transition-transform duration-1000 ease-out"
              style={{
                transform: `translateY(${smoothScrollY * 0.08}px) translate(${cursorOffset.x * 0.3}px, ${cursorOffset.y * 0.2}px)`
              }}
            >
              <div className="w-full h-full bg-neutral-500 opacity-10 mix-blend-hard-light animate-float-subtle-delayed"></div>
            </div>
        </div>

        {/* --- TYPOGRAPHY PATTERN --- */}
        {/* Repeating background text that drifts with scroll */}
        <div 
          className="absolute inset-0 flex flex-col justify-center items-end pr-4 md:pr-16 opacity-[0.2] select-none pointer-events-none z-0 overflow-hidden"
          style={{ transform: `translateY(${smoothScrollY * 0.1}px)` }}
        >
             {Array.from({ length: 24 }).map((_, i) => {
               const alignTarget = 800;
               const progress = Math.min(smoothScrollY / alignTarget, 1);
               const remainingStagger = 1 - progress;
               const staggerAmount = (i % 2 === 0 ? 30 : -10) * remainingStagger;

               return (
                 <div 
                  key={i} 
                  className="text-[5vh] md:text-[6vh] lg:text-[10vh] leading-[1.2] md:leading-[1] lg:leading-[0.85] font-display font-bold uppercase tracking-tight text-transparent [-webkit-text-stroke:1px_rgb(var(--color-ui-slate))] md:[-webkit-text-stroke:1.5px_rgb(var(--color-ui-slate))]"
                  style={{ transform: `translateX(${staggerAmount}px)` }}
                >
                  BERILIO
                </div>
               );
             })}
        </div>

        {/* --- MAIN CONTENT CONTAINER --- */}
        <div className="relative z-10 container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center h-full pb-24 md:pb-0 lg:pb-24 pt-32 md:pt-0">
          
          {/* Changed md:col-span-8 to a flex container to allow child to dictate width */}
          <div className="md:col-span-10 lg:col-span-8 flex flex-col items-start">
            
            {/* The Teal Box: 
              1. Removed 'absolute'. 
              2. Added 'w-fit' so the box wraps tight to the text.
              3. Added 'max-w-full' to prevent it from horizontal scrolling on tiny screens.
            */}
            <div 
              className="relative p-8 md:p-12 bg-brand-teal/50 backdrop-blur-xl rounded-sm w-fit max-w-full"
              style={{
                maskImage: 'linear-gradient(to right, rgb(var(--color-ui-ink)) 10%, rgb(var(--color-ui-ink) / 0.8) 100%)',
                WebkitMaskImage: 'linear-gradient(to right, rgb(var(--color-ui-ink)) 10%, rgb(var(--color-ui-ink) / 0.8) 100%)'
              }}
            >
                <div className="space-y-8 md:space-y-4 lg:space-y-8 relative z-10">
                    <Reveal delay={100} direction="down">
                      <div className="flex flex-wrap items-center gap-4 font-mono text-xs tracking-widest uppercase mb-4">
                          <span className="w-2 h-2 rounded-full bg-orange-700 animate-pulse"></span>
                          <span className="text-orange-700 font-bold">Berilio</span>
                          <span className="text-brand-teal font-bold">Production Labs</span>
                          <span className="hidden md:inline text-brand-gunmetal">///</span>
                          <span className="hidden md:inline text-brand-gunmetal/60">EST. 2024</span>
                      </div>
                    </Reveal>

                    <Reveal delay={200}>
                    {/* Fluid Typography: 
                      Used 'break-words' and responsive leading to ensure 
                      the huge text wraps elegantly inside the box.
                    */}
                    <h1 className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-display font-bold tracking-tight text-brand-black leading-[0.9] break-words">
                        {content.hero.headline}
                    </h1>
                    </Reveal>
                    
                    <Reveal delay={400}>
                    <p className="text-lg md:text-xl text-brand-gunmetal max-w-xl font-light leading-relaxed border-l-2 border-brand-teal pl-6 py-1">
                        {content.hero.subheading}
                    </p>
                    </Reveal>

                    <Reveal delay={600}>
                    <div className="flex flex-col sm:flex-row items-center gap-6 pt-8 md:pt-4 lg:pt-8">
                        <Button 
                          onClick={onOpenInquiry} 
                          variant="primary" 
                          className="!bg-brand-black !border-brand-black !text-white lg:hover:!border-orange-600 lg:hover:!text-brand-teal shadow-none transition-colors duration-300"
                        >
                        {content.hero.primaryCta}
                        </Button>
                        <Button 
                          variant="text" 
                          onClick={() => navigate('/archive')} 
                          className="!text-brand-black transition-all font-bold lg:hover:scale-105 lg:hover:underline lg:hover:decoration-orange-800 lg:hover:!text-teal-800 lg:hover:font-bold lg:hover:[text-underline-offset:0.6em] decoration-4"
                        >
                        {content.hero.secondaryCta}
                        </Button>
                    </div>
                    </Reveal>
                </div>
            </div>
          </div>


          {/* Scroll Indicator */}
          <div className="absolute bottom-8 right-6 md:right-12 flex flex-col items-end text-right font-bold font-mono text-xs text-brand-gunmetal space-y-2 z-20">
            <Reveal delay={800} direction="left">
              <p className="animate-bounce text-orange-700">SCROLL_DOWN</p>
              <div className="h-16 w-[1px] bg-orange-700 ml-auto"></div>
            </Reveal>
          </div>
          
          {/* Telemetry Display (Bottom Left) */}
          <div className="absolute bottom-8 left-6 md:left-12 z-20 hidden md:block">
            <Reveal delay={900} direction="right">
                 <div className="flex flex-col space-y-1 font-mono text-[10px] uppercase tracking-widest text-brand-gunmetal/70 pb-1 border-l-2 border-brand-teal/50 pl-4 bg-neutral-300/10 backdrop-blur-[1px] rounded-r-sm">
                    <div className="flex justify-between w-40 border-b border-brand-gunmetal/10 pb-0.5">
                      <span>HQ_TIME</span>
                      <span className="text-brand-teal font-bold">{time || '--:--:--'}</span>
                    </div>
                    <div className="flex justify-between w-40 border-b border-brand-gunmetal/10 pb-0.5">
                       <span>OFFSET_Y</span>
                       <span className="text-brand-teal">{Math.round(smoothScrollY).toString().padStart(4, '0')}PX</span>
                    </div>
                    <div className="flex justify-between w-40">
                       <span>DISPLAY</span>
                       <span className="text-brand-teal">{dimensions}</span>
                    </div>
                 </div>
            </Reveal>
          </div>

        </div>
    </section>
  );
};
