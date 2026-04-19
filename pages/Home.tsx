import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { Marquee } from '../components/Marquee';
import { WorkItem, MusicItem } from '../types';
import { useSmoothScroll } from '../hooks/useSmoothScroll';

// Modular Sections
import { Hero } from '../components/home/Hero';
import { Services } from '../components/home/Services';
import { Work } from '../components/home/Work';
import { Culture } from '../components/home/Culture';

interface HomeProps {
  onOpenInquiry: (interest?: 'event' | 'music' | 'other') => void;
  onOpenProject: (project: WorkItem) => void;
  onOpenMusic: (track: MusicItem) => void;
}

// --- HOME PAGE CONTROLLER ---
// Orchestrates the main landing page, managing global scroll physics and telemetry.
export const Home: React.FC<HomeProps> = ({ onOpenInquiry, onOpenProject, onOpenMusic }) => {
  const { content } = useContent();
  const location = useLocation();
  
  // --- PHYSICS ENGINE STATE ---
  // Single source of truth for scroll: Smooth Value for visual effects across sub-components
  const smoothScrollY = useSmoothScroll();
  
  // Telemetry State (for Hero visualization)
  const [time, setTime] = useState<string>('');
  const [dimensions, setDimensions] = useState<string>('');

  // --- ANCHOR LINK HANDLER ---
  // Handle Scroll to Section from other pages (e.g. Navigating from About -> Home#Work)
  useEffect(() => {
    if (location.state && location.state.scrollTo) {
      const sectionId = location.state.scrollTo;
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        // Clear state to prevent jump on refresh
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location]);

  // --- TELEMETRY UPDATER ---
  // Updates the "Technical" UI elements in the Hero
  useEffect(() => {
    const updateTime = () => {
        setTime(new Date().toLocaleTimeString('en-AU', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit', 
            hour12: false,
            timeZone: 'Australia/Melbourne'
        }));
    };
    
    const updateDimensions = () => {
        setDimensions(`${window.innerWidth}x${window.innerHeight}`);
    };

    updateTime();
    updateDimensions();

    const timeInterval = setInterval(updateTime, 1000);
    window.addEventListener('resize', updateDimensions);

    return () => {
        clearInterval(timeInterval);
        window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  const scrollToWork = () => {
    const el = document.getElementById('work');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* 1. Hero Section: First Impression */}
      <Hero 
        smoothScrollY={smoothScrollY} 
        content={content} 
        onOpenInquiry={onOpenInquiry} 
        scrollToWork={scrollToWork} 
        time={time} 
        dimensions={dimensions} 
      />

      {/* Transitional Marquee */}
      <Marquee 
        text="ATMOSPHERE // TECHNICALITY // EXECUTION" 
        textSize="text-2xl md:text-4xl"
        className="bg-neutral-200 border-t-[1.5px] border-brand-gunmetal/30"
        reverse={false}
        theme="light"
        currentScroll={smoothScrollY}
      />

      {/* 2. Services Section: Capabilities List */}
      <Services 
        content={content} 
        smoothScrollY={smoothScrollY} 
        onOpenInquiry={onOpenInquiry}
      />

      {/* Transitional Marquee */}
      <Marquee 
        text="IMMERSIVE ENVIRONMENTS // SONIC ARCHITECTURE" 
        className="bg-neutral-200 border-t-[1.5px] border-brand-gunmetal/30" 
        reverse={true}
        theme="light"
        currentScroll={smoothScrollY}
      />

      {/* 3. Work Section: Case Studies */}
      <Work 
        content={content} 
        smoothScrollY={smoothScrollY} 
        onOpenProject={onOpenProject}
      />

      {/* Transitional Marquee */}
      <Marquee 
        text="AUDIO VISUAL SYNERGY // GLOBAL CULTURE // ARTISTIC OUTPUT" 
        className="bg-neutral-200 border-t-[1.5px] border-brand-gunmetal/30" 
        reverse={false}
        theme="light"
        currentScroll={smoothScrollY}
      />

      {/* 4. Culture Section: Music & Blog */}
      <Culture 
        content={content} 
        smoothScrollY={smoothScrollY} 
        onOpenMusic={onOpenMusic}
      />
    </>
  );
};
