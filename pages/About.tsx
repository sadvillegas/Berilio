import React, { useState, useEffect, useRef } from 'react';
import { useContent } from '../context/ContentContext';
import { useSmoothCursorParallax } from '../context/MouseContext';
import { Reveal } from '../components/Reveal';
import { Marquee } from '../components/Marquee';
import { ParallaxImage } from '../components/ParallaxImage';
import { OptimizedImage } from '../components/OptimizedImage';
import { ChromaticGrid } from '../components/effects';
import { getIconByName } from '../utils/iconMap';
import { Plus, Users, BookOpen, User, ArrowUpRight } from 'lucide-react';

// --- INTERNAL COMPONENTS ---
// Internal Breadcrumb Component used for in-page navigation
const SectionNav: React.FC<{ activeId: string; theme?: 'light' | 'dark' }> = ({ activeId, theme = 'light' }) => {
  const sections = [
    { id: 'story', label: '01 / Story', icon: BookOpen },
    { id: 'leadership', label: '02 / Leadership', icon: User },
    { id: 'partners', label: '03 / Partners', icon: ArrowUpRight }
  ];

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-3 font-mono text-sm md:text-xs uppercase tracking-widest mb-12 select-none">
      {sections.map((section, idx) => {
        const isActive = section.id === activeId;
        const Icon = section.icon;

        return (
          <React.Fragment key={section.id}>
            <div className="flex items-center gap-2">
              {isActive && (
                <Icon className="w-5 h-5 md:w-5 md:h-5 text-brand-teal" />
              )}
              <button 
                onClick={() => handleScrollTo(section.id)}
                className={`transition-all duration-300 pb-0.5 border-b text-left w-fit ${
                  isActive 
                    ? 'text-brand-black font-bold border-black' 
                    : 'text-brand-gunmetal/40 lg:hover:text-brand-gunmetal border-transparent'
                }`}
              >
                {section.label}
              </button>
            </div>
            {idx < sections.length - 1 && (
              <span className="text-brand-gunmetal/20 text-[10px] hidden md:inline">//</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// --- ABOUT PAGE COMPONENT ---
export const About: React.FC = () => {
  const { content } = useContent();
  const [smoothScrollY, setSmoothScrollY] = useState(0);
  const targetScroll = useRef(0);
  const { about } = content;

  // Smooth cursor parallax for background elements
  const cursorOffset = useSmoothCursorParallax(25, 0.04);

  // --- PARALLAX ENGINE ---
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

  return (
    <div className="min-h-screen text-brand-black relative bg-neutral-200">
      
      {/* --- SECTION 1: PROFILE --- */}
      {/* High-impact agency statement */}
      <section id="profile" className="pt-40 pb-24 relative z-10 overflow-hidden">
        
        {/* Background Ambience - Scoped to Profile Section only */}
        <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
            {/* Top Right Blob - Cursor reactive */}
            <div
              className="absolute top-[5%] right-[5%] w-[25vw] h-[40vh] bg-brand-teal opacity-5 mix-blend-multiply"
              style={{
                transform: `translateY(${smoothScrollY * 0.15}px) translate(${cursorOffset.x * 1.2}px, ${cursorOffset.y * 0.8}px)`
              }}
            ></div>
             {/* Bottom Left Blob - Cursor reactive */}
            <div
              className="absolute bottom-[10%] left-[0%] w-[20vw] h-[30vh] bg-brand-gunmetal opacity-5 mix-blend-multiply"
              style={{
                transform: `translateY(${-smoothScrollY * 0.08}px) translate(${cursorOffset.x * -0.6}px, ${cursorOffset.y * 0.5}px)`
              }}
            ></div>
        </div>

        <div className="container mx-auto px-6 md:px-12 relative z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              
              {/* Text Column */}
              <div>
                  <Reveal>
                    <div className="border-l-4 border-brand-teal pl-8 relative">
                      <div className="absolute -left-[5px] -top-2 w-2 h-2 bg-brand-teal"></div>
                      
                      <div className="flex items-center gap-3 font-mono text-brand-teal text-xs uppercase tracking-widest mb-8">
                          <div className="w-2 h-2 bg-brand-teal animate-pulse"></div>
                          <span>Agency Profile</span>
                          <span className="text-brand-gunmetal">///</span>
                          <span className="text-brand-gunmetal">Ethos</span>
                      </div>

                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight leading-[0.9] mb-12 text-brand-black whitespace-pre-wrap">
                        {about.profile.headline}
                      </h1>
                      <p className="text-xl md:text-2xl text-brand-gunmetal font-light leading-relaxed max-w-2xl">
                        {about.profile.subheading}
                      </p>
                    </div>
                  </Reveal>
              </div>

              {/* Image Column */}
              <div className="relative flex justify-center">
                 <Reveal delay={200} className="w-full max-w-2xl relative">
                    <ParallaxImage 
                       src={about.profile.image} 
                       alt="Berilio Production Environment"
                       className="aspect-video w-full shadow-2xl border border-white/20"
                    />
                    {/* Floating Caption */}
                    <div className="absolute -bottom-6 -left-6 bg-brand-black p-6 border border-brand-gunmetal hidden md:block z-20 shadow-xl">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="w-1.5 h-1.5 bg-brand-teal rounded-full animate-pulse"></span>
                            <p className="text-brand-teal font-mono text-[10px] uppercase tracking-widest">Live Operations</p>
                        </div>
                        <p className="text-white font-display font-bold text-lg">Melbourne HQ</p>
                    </div>
                 </Reveal>
              </div>

          </div>
        </div>
      </section>

      {/* Marquee 1 - Updated to be relevant to Profile */}
      <Marquee 
        text="HIGH-END PRODUCTION // IMMERSIVE ENVIRONMENTS // CULTURAL PLATFORM // LIVE EXPERIENCE" 
        className="bg-neutral-300 border-y border-brand-gunmetal/20 py-4 relative z-20" 
        theme="light"
        textSize="text-2xl md:text-4xl"
        currentScroll={smoothScrollY}
        separatorColor="text-orange-800/80"
        reverse={true}
      />

      {/* --- SECTION 2 & 3: STORY & VALUES --- */}
      {/* Historical context, mission and core pillars */}
      <section id="story" className="py-24 relative z-10 bg-neutral-200">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-neutral-300/30 -z-10 border-l border-brand-gunmetal/5"></div>

        <div className="container mx-auto px-6 md:px-12 relative">
          <SectionNav activeId="story" />

          {/* STORY CONTENT */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
             {/* Left Image Column */}
             <div className="relative order-2 lg:order-1 flex justify-center lg:justify-start">
                <div className="relative w-full max-w-lg">
                    {/* Primary Image - Scaled Down slightly */}
                    <Reveal className="w-[85%] relative z-10">
                      <ParallaxImage 
                         src={about.story.imagePrimary} 
                         alt="Berilio Planning Session"
                         className="aspect-[4/5] w-full shadow-xl border border-white/20"
                      />
                    </Reveal>

                    {/* Secondary Image - Added */}
                    <div className="absolute top-[60%] -right-8 w-[55%] z-20">
                         <Reveal delay={200}>
                            <ParallaxImage 
                                src={about.story.imageSecondary} 
                                alt="Process Detail"
                                className="aspect-square w-full shadow-2xl border border-white/20"
                            />
                         </Reveal>
                    </div>

                    {/* Decorative Marker */}
                    <div className="absolute top-4 left-4 z-30 bg-brand-black/80 px-3 py-1 text-white font-mono text-[10px] uppercase">
                      Ref. 042-B
                    </div>
                </div>
             </div>

             {/* Right Text Column */}
             <div className="relative order-1 lg:order-2">
                <Reveal>
                    <div className="absolute -left-8 top-0 bottom-0 w-[1px] bg-brand-teal/20 hidden lg:block"></div>
                    {/* Render Title with HTML to allow span styling if user inputs formatting, or just render as is. 
                        For this level of CMS, we'll split by newline for visual breaks or allow HTML. 
                        For safety, just simple text rendering with <br> via css whitespace. 
                    */}
                    <h2 className="text-4xl font-display font-bold uppercase mb-8 text-brand-black leading-none whitespace-pre-wrap">
                      {about.story.title}
                    </h2>
                    <div className="prose prose-lg text-brand-gunmetal font-light leading-relaxed space-y-6 whitespace-pre-wrap">
                        {about.story.body}
                    </div>
                </Reveal>
             </div>
          </div>

          {/* VALUES CONTENT (Merged) */}
          <div id="values">
            <Reveal delay={200}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-brand-gunmetal/10 border border-brand-gunmetal/10 mt-8">
                    {about.values.map((val, i) => (
                        <div key={i} className="bg-neutral-100 p-8 md:p-12 group hover:bg-white transition-colors relative overflow-hidden">
                            <div className="flex justify-between items-start mb-6">
                                <div className="text-brand-gunmetal/40 group-hover:text-brand-teal group-hover:-translate-y-1 transition-all duration-300">
                                     {getIconByName(val.iconName, "w-6 h-6")}
                                </div>
                                <span className="text-brand-teal font-mono text-xs border border-brand-teal/20 px-1.5 py-0.5 rounded-sm">VAL_{val.num}</span>
                            </div>
                            <h3 className="text-xl font-bold font-display mb-3 text-brand-black group-hover:text-brand-teal transition-colors">{val.title}</h3>
                            <p className="text-brand-gunmetal/80 font-light text-sm leading-relaxed">{val.desc}</p>
                        </div>
                    ))}
                </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Transition Marquee 2 - Merged content */}
      <Marquee 
        text="SENSORY ARCHITECTURE // TECHNICAL RIGOR // CULTURAL INTEGRITY // GLOBAL PERSPECTIVE" 
        className="bg-neutral-300 border-y border-brand-gunmetal/20 py-4 relative z-20" 
        theme="light"
        textSize="text-2xl md:text-4xl"
        currentScroll={smoothScrollY}
        separatorColor="text-orange-800/80"
        reverse={false}
      />

      {/* --- SECTION 4: LEADERSHIP --- */}
      {/* Team profiles */}
      <section id="leadership" className="py-24 relative z-10 bg-neutral-200 overflow-hidden">
        
        {/* Background Decorative Elements - Cursor reactive */}
        <div className="absolute inset-0 pointer-events-none">
           {/* Drifting Rect 1 (Top Left) */}
           <div
             className="absolute top-[10%] left-[-2%] w-[15vw] h-[15vw] bg-neutral-300 opacity-50 mix-blend-multiply"
             style={{
               transform: `translateY(${smoothScrollY * 0.04}px) translate(${cursorOffset.x * -0.8}px, ${cursorOffset.y * 0.6}px)`
             }}
           ></div>

           {/* Drifting Rect 2 (Bottom Right) */}
           <div
             className="absolute bottom-[5%] right-[-5%] w-[25vw] h-[20vh] bg-brand-teal opacity-5 mix-blend-multiply"
             style={{
               transform: `translateY(${-smoothScrollY * 0.02}px) translate(${cursorOffset.x * 1.0}px, ${cursorOffset.y * -0.5}px)`
             }}
           ></div>
        </div>

        <div className="container mx-auto px-6 md:px-12 relative z-10">
           <SectionNav activeId="leadership" />
           
           <Reveal>
              <div className="flex items-center justify-between mb-16">
                 <h2 className="text-3xl font-display font-bold uppercase text-brand-black">Core Team</h2>
                 <span className="font-mono text-xs text-brand-gunmetal/50 bg-white/50 px-2 py-1">LEADERSHIP_UNIT</span>
              </div>
           </Reveal>

           {/* Team Grid - Side by Side */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
              {about.team.map((member, idx) => (
                <Reveal key={idx} delay={idx * 100}>
                   <div className="group flex flex-col h-full bg-white border border-brand-gunmetal/10 hover:border-brand-teal transition-colors p-6 shadow-[4px_4px_0px_rgb(var(--color-ui-ink)/0.02)] hover:shadow-[4px_4px_0px_rgb(var(--color-brand-teal)/0.1)] relative">
                      
                      {/* Technical Corner Marker */}
                      <div className="absolute top-0 right-0 w-0 h-0 border-t-[20px] border-r-[20px] border-t-brand-teal border-r-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                      {/* Photo */}
                      <div className="aspect-[3/4] bg-neutral-300 relative overflow-hidden mb-6 border border-neutral-100">
                         <OptimizedImage 
                           src={member.image} 
                           alt={member.name}
                           fit="cover"
                           quality={85}
                           className="w-full h-full transition-all duration-700 grayscale lg:group-hover:grayscale-0 lg:group-hover:scale-105"
                           responsive={true}
                         />
                         <div className="absolute inset-0 bg-brand-teal/10 opacity-0 lg:group-hover:opacity-100 transition-opacity mix-blend-multiply"></div>
                      </div>

                      {/* Bio Content */}
                      <div className="flex-1 flex flex-col">
                          <div className="flex justify-between items-start mb-2">
                             <h3 className="text-2xl md:text-3xl font-bold font-display lg:group-hover:text-brand-teal transition-colors text-brand-black">{member.name}</h3>
                             <Plus className="w-5 h-5 opacity-0 lg:group-hover:opacity-100 transition-opacity text-brand-teal mt-1" />
                          </div>
                          
                          <p className="text-brand-teal font-mono text-xs uppercase tracking-widest mb-4">{member.role}</p>
                          
                          <p className="text-brand-gunmetal mb-6 leading-relaxed text-sm font-light flex-1">
                             {member.bio}
                          </p>

                          <div className="border-t border-brand-gunmetal/10 pt-4 mt-auto">
                             <p className="font-mono text-[10px] uppercase text-brand-gunmetal/60 mb-1">Background</p>
                             <p className="font-display font-bold text-sm text-brand-black">{member.bg}</p>
                          </div>
                      </div>
                   </div>
                </Reveal>
              ))}
           </div>
        </div>
      </section>

      {/* Transition Marquee 3 - Added between Team and Partners */}
      <Marquee 
        text="GLOBAL NETWORK // INDUSTRY STANDARDS // COLLABORATIVE EXCELLENCE // WORLDWIDE" 
        className="bg-neutral-300 border-y border-brand-gunmetal/20 py-4 relative z-20" 
        theme="light"
        textSize="text-2xl md:text-4xl"
        currentScroll={smoothScrollY}
        reverse={true}
        separatorColor="text-orange-800/80"
      />

      {/* --- SECTION 5: PARTNERS --- */}
      {/* Selected clients and partners */}
      <div id="partners" className="border-t border-brand-gunmetal/20 bg-neutral-200 relative overflow-hidden">
         {/* Chromatic RGB Grid - Interactive background */}
         <ChromaticGrid scrollOffset={smoothScrollY} />

         <div className="container mx-auto px-6 md:px-12 py-24 relative z-10">
            <SectionNav activeId="partners" />
            <Reveal>
               <div className="flex items-end justify-between mb-16">
                  <div>
                      <div className="flex items-center gap-2 mb-2 text-brand-teal font-mono text-[10px] uppercase tracking-widest">
                         <span className="w-1.5 h-1.5 bg-brand-teal rounded-full animate-pulse"></span>
                         Network Status: Active
                      </div>
                      <h3 className="text-3xl font-display font-bold uppercase text-brand-black">Collaborators</h3>
                  </div>
                  <div className="hidden md:block text-right">
                      <p className="font-mono text-xs text-brand-gunmetal uppercase tracking-widest">Global Operations</p>
                      <p className="font-mono text-[10px] text-brand-gunmetal/60">SYNC_ID: 884-29</p>
                  </div>
               </div>
            </Reveal>

            {/* Opaque Grid Layout */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-brand-gunmetal/20 border border-brand-gunmetal/20">
               {about.partners.map((partner, idx) => (
                 <div key={idx} className="group relative bg-neutral-100 aspect-square md:aspect-[4/3] flex flex-col justify-between p-6 overflow-hidden z-0">
                    
                    {/* Hover Background - Solid Color (Updated) */}
                    <div className="absolute inset-0 bg-orange-800/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"></div>

                    {/* Corner Accents - White Viewfinder style */}
                    <div className="absolute top-2 left-2 w-3 h-3 border-l border-t border-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                    <div className="absolute top-2 right-2 w-3 h-3 border-r border-t border-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                    <div className="absolute bottom-2 left-2 w-3 h-3 border-l border-b border-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                    <div className="absolute bottom-2 right-2 w-3 h-3 border-r border-b border-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>

                    {/* Top Row: Index & Icon */}
                    <div className="flex justify-between items-start relative z-10">
                        <span className="font-mono text-[10px] text-brand-gunmetal/40 group-hover:text-white/60 transition-colors duration-300">
                            {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <ArrowUpRight className="w-3 h-3 text-brand-gunmetal/40 group-hover:text-white transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 opacity-0 group-hover:opacity-100" />
                    </div>

                    {/* Middle: Brand Name */}
                    <div className="relative z-10 flex items-center justify-center flex-1">
                        <span className="font-display font-bold text-lg md:text-xl text-brand-gunmetal group-hover:text-white transition-colors duration-300 uppercase tracking-tight leading-none text-center">
                            {partner.name}
                        </span>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </div>

    </div>
  );
};
