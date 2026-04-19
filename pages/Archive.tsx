import React, { useState, useEffect, useRef, useMemo, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { useSmoothCursorParallax } from '../context/MouseContext';
import { ParallaxImage } from '../components/ParallaxImage';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { Plus, Play, Disc, Mic2, ArrowDown, Search } from 'lucide-react';
import { WorkItem, MusicItem } from '../types';

interface ArchiveProps {
  onOpenProject: (project: WorkItem) => void;
  onOpenMusic: (track: MusicItem) => void;
}

export const Archive: React.FC<ArchiveProps> = ({ onOpenProject, onOpenMusic }) => {
  const { content } = useContent();
  const location = useLocation();

  // --- STATE MANAGEMENT ---
  // Initialize state from location to prevent layout shift and potential scroll issues
  const [activeCategory, setActiveCategory] = useState<'projects' | 'recordings'>(() =>
    location.state?.filter === 'recordings' ? 'recordings' : 'projects'
  );
  const [filter, setFilter] = useState(() =>
    location.state?.filter === 'recordings' ? 'releases' : 'all'
  );

  const [visibleCount, setVisibleCount] = useState(12); // Pagination limit
  const [searchQuery, setSearchQuery] = useState('');

  // Scroll State for Parallax Effects
  const [smoothScrollY, setSmoothScrollY] = useState(0);
  const targetScroll = useRef(0);

  // Smooth cursor parallax for background elements
  const cursorOffset = useSmoothCursorParallax(25, 0.04);

  // Autonomous time-based drift — subtle ambient motion independent of cursor
  const [drift, setDrift] = useState({ x: 0, y: 0 });
  useEffect(() => {
    let rafId: number;
    const tick = () => {
      const t = Date.now() / 1000;
      setDrift({
        x: Math.sin(t * 0.15) * 6 + Math.sin(t * 0.08) * 4,
        y: Math.cos(t * 0.12) * 5 + Math.cos(t * 0.06) * 3,
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // --- INITIALIZATION ---
  // Use LayoutEffect to force scroll reset before paint
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    targetScroll.current = 0;
    setSmoothScrollY(0);

    // Disable browser scroll restoration to prevent fighting
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, [location.pathname, location.key, location.state]);

  // Handle Updates if component is reused
  useEffect(() => {
     if (location.state?.filter === 'recordings') {
        setActiveCategory('recordings');
        setFilter('releases');
     } else {
        // Optional: Reset to defaults if navigating to archive without state (e.g. via nav)
        // Only if we want to force 'projects' view when clicking 'Archive' in menu
        if (!location.state && location.pathname === '/archive') {
             // We can keep current state or reset. Keeping current state is usually better UX unless specified.
             // But for consistency with the initial state logic:
             // setActiveCategory('projects');
             // setFilter('all');
        }
     }
  }, [location.state, location.pathname]);

  const eventCategories = useMemo(() => {
    if (content.eventCategories && content.eventCategories.length) {
      return content.eventCategories;
    }
    const fromItems = content.work.map((item) => item.category).filter(Boolean);
    return Array.from(new Set(fromItems));
  }, [content.eventCategories, content.work]);

  // --- FILTERING ENGINE ---
  const filteredItems = useMemo(() => {
    let items: (WorkItem | MusicItem)[] = activeCategory === 'projects' ? content.work : content.music;

    // 1. Category/Type Filter
    if (activeCategory === 'projects') {
        if (filter !== 'all') {
            items = items.filter((w: any) => String(w.category).toLowerCase() === String(filter).toLowerCase());
        }
    } else {
        items = items.filter((m: any) => {
            if (filter === 'releases') return m.type === 'release';
            if (filter === 'sessions') return m.type === 'mix';
            return true;
        });
    }

    // 2. Search Query Filter
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        items = items.filter((item: any) =>
             item.title.toLowerCase().includes(query) ||
             (item.description && item.description.toLowerCase().includes(query)) ||
             (item.artist && item.artist.toLowerCase().includes(query)) ||
             (item.category && item.category.toLowerCase().includes(query))
        );
    }

    return items;
  }, [activeCategory, filter, content.work, content.music, searchQuery]);

  // Reset pagination when filter changes to avoid empty views
  useEffect(() => {
    setVisibleCount(12);
  }, [activeCategory, filter, searchQuery]);

  useEffect(() => {
    if (activeCategory !== 'projects' || filter === 'all') return;
    const exists = eventCategories.some((category) => category.toLowerCase() === filter.toLowerCase());
    if (!exists) {
      setFilter('all');
    }
  }, [activeCategory, filter, eventCategories]);

  // Derived state for rendering
  const visibleItems = useMemo(() => filteredItems.slice(0, visibleCount), [filteredItems, visibleCount]);
  const hasMore = visibleItems.length < filteredItems.length;

  const projectFilters = ['all', ...eventCategories];
  const musicFilters = ['releases', 'sessions'];
  const currentFilters = activeCategory === 'projects' ? projectFilters : musicFilters;

  // --- SCROLL PHYSICS LOOP ---
  // Interpolates scroll values for smooth parallax elements
  useEffect(() => {
    const handleScroll = () => {
      targetScroll.current = window.scrollY;
    };

    let rafId: number;
    const updateSmoothScroll = () => {
      setSmoothScrollY(current => {
        const diff = targetScroll.current - current;
        if (Math.abs(diff) < 0.5) return targetScroll.current;
        return current + (diff * 0.1);
      });
      rafId = requestAnimationFrame(updateSmoothScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateSmoothScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  return (
    <div className="min-h-screen bg-brand-black text-white pt-32 pb-24 relative overflow-hidden">

      {/* --- AMBIENT BACKGROUND LAYERS --- */}

      {/* 1. Floating Geometric Shapes (Fixed to viewport) */}
      <div className="fixed inset-0 overflow-hidden z-0 pointer-events-none">
          {/* Base neutral shapes - always visible */}
          <div
            className="absolute top-[-5%] right-[0%] w-[45vw] h-[55vh] bg-neutral-900/15 will-change-transform"
            style={{ transform: `translateY(${smoothScrollY * 0.05}px) translate(${cursorOffset.x * 1.2 + drift.x * 1.0}px, ${cursorOffset.y * -0.8 + drift.y * 0.7}px)` }}
          ></div>
          <div
            className="absolute bottom-[0%] left-[-5%] w-[30vw] h-[40vh] bg-neutral-800/10 will-change-transform"
            style={{ transform: `translateY(${-smoothScrollY * 0.08}px) translate(${cursorOffset.x * -0.6 + drift.x * -0.8}px, ${cursorOffset.y * 0.5 + drift.y * 1.1}px)` }}
          ></div>
          <div
            className="absolute top-[40%] right-[10%] w-[18vw] h-[25vh] border border-neutral-700/20 will-change-transform"
            style={{ transform: `translateY(${smoothScrollY * 0.02}px) translate(${cursorOffset.x * -1.0 + drift.x * 0.6}px, ${cursorOffset.y * 0.8 + drift.y * -0.9}px)` }}
          ></div>
          <div
            className="absolute top-[10%] left-[5%] w-[12vw] h-[12vw] bg-neutral-800/8 will-change-transform"
            style={{ transform: `translateY(${smoothScrollY * 0.1}px) translate(${cursorOffset.x * 0.8 + drift.x * -1.2}px, ${cursorOffset.y * -0.6 + drift.y * 0.5}px)` }}
          ></div>
          <div
            className="absolute bottom-[-15%] right-[15%] w-[50vw] h-[25vh] bg-neutral-900/8 will-change-transform"
            style={{ transform: `translateY(${-smoothScrollY * 0.04}px) translate(${cursorOffset.x * -0.4 + drift.x * 0.9}px, ${cursorOffset.y * 0.3 + drift.y * -0.6}px)` }}
          ></div>

      </div>

      {/* 2. Drifting Typography Pattern (Fixed to viewport) */}
      <div
        className="fixed inset-0 flex flex-col justify-start pt-20 items-start pl-4 gap-1 select-none pointer-events-none z-0 overflow-hidden will-change-transform"
        style={{ transform: `translateY(${smoothScrollY * 0.05}px) translate(${cursorOffset.x * 0.1}px, ${cursorOffset.y * 0.1}px)` }}
      >
           {Array.from({ length: 25 }).map((_, i) => {
             const alignTarget = 2500;
             const progress = Math.min(smoothScrollY / alignTarget, 1);
             const remainingStagger = 1 - progress;
             const staggerAmount = (i % 2 === 0 ? 250 : -250) * remainingStagger;

             return (
               <div
                key={i}
                className="text-[10vh] md:text-[15vh] leading-[0.85] font-display font-bold uppercase tracking-tight text-transparent [-webkit-text-stroke:1px_rgba(60,60,60,0.25)]"
                style={{ transform: `translateX(${staggerAmount}px)` }}
              >
                ARCHIVE
              </div>
             );
           })}
      </div>

      {/* --- FOREGROUND CONTENT --- */}
      <div className="container mx-auto px-6 md:px-12 relative z-10">

        {/* Header & Controls Container */}
        <Reveal>
          <div className="mb-24 border-b border-neutral-800 pb-12 backdrop-blur-sm bg-brand-black/30 p-8 border border-white/5">

             {/* Breadcrumbs */}
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4 text-brand-teal font-mono text-xs tracking-widest uppercase">
                  <span className="w-2 h-2 bg-brand-teal animate-pulse"></span>
                  <span>Database Access</span>
                  <span className="text-neutral-500">///</span>
                  <span className="text-neutral-500">Full Index</span>
                </div>
             </div>

              {/* Page Title */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-white leading-[0.9] mb-8">
                {activeCategory === 'projects' ? 'Selected Works.' : 'Audio Archive.'}
              </h1>

              {/* Filter Interface */}
              <div className="flex flex-col gap-6">

                {/* Level 1: Category Switcher (Buttons) & Search */}
                <div className="flex flex-wrap items-center gap-6 mb-4">
                  <div className="flex gap-4">
                    <Button
                        onClick={() => { setActiveCategory('projects'); setFilter('all'); }}
                        variant={activeCategory === 'projects' ? 'primary' : 'outline'}
                        className="!py-3 !px-8"
                    >
                        Projects
                    </Button>
                    <Button
                        onClick={() => { setActiveCategory('recordings'); setFilter('releases'); }}
                        variant={activeCategory === 'recordings' ? 'primary' : 'outline'}
                        className="!py-3 !px-8"
                    >
                        Recordings
                    </Button>
                  </div>

                  {/* Search Input */}
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <input
                        type="text"
                        placeholder="Search Database..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-neutral-900/50 border border-neutral-700 py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-teal text-white transition-colors placeholder:text-neutral-600 font-mono"
                    />
                  </div>
                </div>

                {/* Level 2: Sub-Filters (Text Links) */}
                <div className="flex items-baseline gap-4 font-mono text-xs uppercase tracking-widest text-neutral-500">
                    <div className="flex flex-wrap items-baseline gap-3">
                    {currentFilters.map((f, idx) => (
                        <React.Fragment key={f}>
                        <button
                            onClick={() => setFilter(f)}
                            className={`transition-all duration-300 pb-1 border-b-2 uppercase ${
                            filter === f
                                ? 'text-white border-white'
                                : 'text-neutral-500 border-transparent lg:hover:text-brand-teal lg:hover:border-transparent'
                            }`}
                        >
                            {f}
                        </button>
                        {idx < currentFilters.length - 1 && (
                            <span className="text-neutral-700 text-[10px]">//</span>
                        )}
                        </React.Fragment>
                    ))}
                    </div>
                </div>
             </div>
          </div>
        </Reveal>

        {/* --- GRID DISPLAY --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {activeCategory === 'projects' ? (
             // [VIEW A] PROJECTS GRID
             visibleItems.map((work: any, idx) => (
              <Reveal key={work.id} delay={(idx % 12) * 50}>
                <div
                  className="group cursor-pointer relative"
                  onClick={() => onOpenProject(work)}
                >
                  {/* Hover Corner Markers */}
                  <div className="absolute -top-2 -left-2 w-4 h-4 border-t border-l border-brand-teal/0 lg:group-hover:border-brand-teal/100 transition-colors duration-300 z-20"></div>
                  <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b border-r border-brand-teal/0 lg:group-hover:border-brand-teal/100 transition-colors duration-300 z-20"></div>

                  <ParallaxImage
                    src={work.image}
                    alt={work.title}
                    className="aspect-[3/4] mb-6 border border-neutral-800 lg:group-hover:border-brand-teal/50 transition-colors w-full shadow-lg"
                    overlayContent={(
                      <div className="absolute inset-0 p-6 flex flex-col justify-between opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 z-30">
                        <div className="flex justify-between items-start">
                           <span className="font-mono text-[10px] text-white/70 bg-black/50 backdrop-blur px-2 py-1">IMG_0{idx + 1}</span>
                           <Plus className="w-4 h-4 text-brand-teal" />
                        </div>
                        <div className="self-end">
                           <span className="font-mono text-[10px] uppercase text-brand-teal bg-black/80 backdrop-blur px-3 py-1">View Case Study</span>
                        </div>
                      </div>
                    )}
                  />

                  <div className="flex justify-between items-start border-t border-neutral-800 pt-4 lg:group-hover:border-brand-teal/50 transition-colors relative">
                    <div>
                      <h3 className="text-lg font-bold font-display text-neutral-200 lg:group-hover:text-brand-teal transition-colors">{work.title}</h3>
                      <p className="text-sm text-neutral-500 mt-1 font-mono">{work.description}</p>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-600 uppercase mt-1 border border-neutral-800 px-2 py-0.5 rounded-full lg:group-hover:border-brand-teal/30 lg:group-hover:text-brand-teal transition-colors">
                      {work.category.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </Reveal>
             ))
          ) : (
             // [VIEW B] MUSIC GRID
             visibleItems.map((release: any, idx) => (
              <Reveal key={release.id} delay={(idx % 12) * 50}>
                <div
                  className="group cursor-pointer relative"
                  onClick={() => onOpenMusic(release)}
                >
                   <div className="aspect-square bg-neutral-900 border border-neutral-800 mb-6 relative overflow-hidden lg:group-hover:border-brand-teal/50 transition-colors">
                      <img
                        src={release.image}
                        alt={release.title}
                        className="w-full h-full object-cover filter grayscale lg:group-hover:grayscale-0 transition-all duration-700 lg:group-hover:scale-105"
                      />

                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px]">
                         <div className="w-16 h-16 rounded-full border border-white/50 bg-black/50 flex items-center justify-center lg:hover:scale-110 transition-transform">
                            <Play className="w-6 h-6 text-white ml-1" />
                         </div>
                      </div>

                      <div className="absolute top-0 right-0 p-4">
                         <span className="bg-black/80 text-white font-mono text-xs px-2 py-1 border border-neutral-700">{release.catalogNumber}</span>
                      </div>

                      {/* Format Icon Indicator */}
                      <div className="absolute bottom-0 left-0 p-4">
                         {release.type === 'mix' ? (
                             <div className="bg-brand-teal/80 text-white p-1 rounded-full" title="Session">
                                 <Mic2 className="w-3 h-3" />
                             </div>
                         ) : (
                             <div className="bg-white/10 backdrop-blur text-white p-1 rounded-full" title="Release">
                                 <Disc className="w-3 h-3" />
                             </div>
                         )}
                      </div>
                   </div>

                   <div className="flex justify-between items-start">
                      <div>
                         <h3 className="text-xl font-bold font-display text-white lg:group-hover:text-brand-teal transition-colors">{release.title}</h3>
                         <p className="text-neutral-400 font-mono text-sm">{release.artist}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-[10px] font-mono uppercase border px-2 py-0.5 rounded ${release.type === 'mix' ? 'border-brand-teal text-brand-teal' : 'border-neutral-800 text-neutral-500'}`}>
                            {release.type === 'mix' ? 'SESSION' : 'RELEASE'}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-600">{release.format}</span>
                      </div>
                   </div>
                </div>
              </Reveal>
             ))
          )}
        </div>

        {/* --- PAGINATION CONTROL --- */}
        <div className="mt-24 text-center border-t border-neutral-800 pt-12 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 text-neutral-600">
             <Plus
               className="w-6 h-6"
               style={{ transform: `rotate(${smoothScrollY * 0.2}deg)` }}
             />
          </div>

          {hasMore ? (
             <div className="mb-16">
                 <Button onClick={handleLoadMore} variant="outline" className="group !py-4 !px-12 border-neutral-700 lg:hover:border-brand-teal lg:hover:text-brand-teal text-white">
                    <span className="flex items-center gap-2">
                       Load More <ArrowDown className="w-4 h-4 lg:group-hover:translate-y-1 transition-transform" />
                    </span>
                 </Button>
                 <p className="text-neutral-600 text-xs font-mono mt-4">SHOWING {visibleCount} OF {filteredItems.length}</p>
             </div>
          ) : (
             <div className="mb-16">
               <p className="text-neutral-600 text-xs font-mono uppercase tracking-widest">End of Archive</p>
             </div>
          )}
        </div>

      </div>
    </div>
  );
};
