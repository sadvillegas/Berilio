import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Reveal } from '../Reveal';
import { Button } from '../Button';
import { Play, Plus, Disc, Mic2, ArrowRight } from 'lucide-react';
import { ContentState, MusicItem } from '../../types';
import { SectionNav } from './SectionNav';
import { OptimizedImage } from '../OptimizedImage';
import { useSmoothCursorParallax } from '../../context/MouseContext';

interface CultureProps {
  content: ContentState;
  smoothScrollY: number;
  onOpenMusic: (track: MusicItem) => void;
}

// --- SUB-COMPONENT: MUSIC CARD ---
// Represents a single release or mix
const MusicCard = ({ item, onClick }: { item: any, onClick: () => void }) => (
    <div className="group cursor-pointer" onClick={onClick}>
    <div className="aspect-square bg-gray-100 relative overflow-hidden mb-4 shadow-sm lg:group-hover:shadow-[8px_8px_0px_rgb(var(--color-brand-teal)/0.2)] transition-all duration-300 border border-neutral-300 lg:group-hover:border-brand-teal">
       <OptimizedImage
         src={item.image}
         alt={item.title}
         fit="cover"
         quality={85}
         aspectRatio="1/1"
         className="w-full h-full lg:group-hover:scale-105 transition-transform duration-700 filter grayscale lg:group-hover:grayscale-0"
         responsive={true}
       />
       
       {/* Overlay Play Button */}
       <div className="absolute inset-0 flex items-center justify-center opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 bg-black/20 backdrop-blur-[1px]">
          <div className="w-16 h-16 rounded-full bg-brand-teal text-white flex items-center justify-center transform scale-50 lg:group-hover:scale-100 transition-transform duration-300">
            <Play className="w-6 h-6 ml-1" />
          </div>
       </div>

       <div className="absolute top-0 right-0 p-3">
          <span className="bg-white/90 backdrop-blur text-[10px] font-mono uppercase px-2 py-1 text-brand-black border border-gray-200">
            {item.catalogNumber}
          </span>
       </div>
    </div>

    <div className="flex justify-between items-start">
       <div>
          <h4 className="text-lg font-bold font-display text-brand-black lg:group-hover:text-brand-teal transition-colors leading-tight">{item.title}</h4>
          <p className="text-xs font-mono text-brand-gunmetal mt-1">{item.artist}</p>
       </div>
       <Plus className="w-4 h-4 text-brand-gunmetal/30 lg:group-hover:text-brand-teal transition-colors mt-1" />
    </div>
  </div>
);

// --- CULTURE SECTION COMPONENT ---
// Displays latest releases and mixes.
export const Culture: React.FC<CultureProps> = ({ content, smoothScrollY, onOpenMusic }) => {
  const navigate = useNavigate();
  const cursorOffset = useSmoothCursorParallax(25, 0.04);
  const spotlight = content.spotlight ?? { events: [], recordings: [], sessions: [] };
  const musicById = new Map(content.music.map((item) => [String(item.id), item]));
  const spotlightReleases = spotlight.recordings
    .map((id) => musicById.get(String(id)))
    .filter((item): item is MusicItem => Boolean(item))
    .filter((item) => item.type === 'release' || !item.type);
  const spotlightMixes = spotlight.sessions
    .map((id) => musicById.get(String(id)))
    .filter((item): item is MusicItem => Boolean(item))
    .filter((item) => item.type === 'mix');
  // Filter content types
  const releases = spotlightReleases.length
    ? spotlightReleases.slice(0, 2)
    : content.music.filter(item => item.type === 'release' || !item.type).slice(0, 2);
  const mixes = spotlightMixes.length
    ? spotlightMixes.slice(0, 2)
    : content.music.filter(item => item.type === 'mix').slice(0, 2);

  return (
    <section id="culture" className="py-24 bg-neutral-200 relative overflow-hidden text-brand-black">
        
        {/* Animated Background Blob - Cursor reactive */}
        <div
          className="absolute top-1/2 right-0 w-[40vw] h-[60vh] bg-neutral-300 pointer-events-none mix-blend-multiply opacity-50"
          style={{
            transform: `translate(30%, -50%) translateY(${(smoothScrollY - 3000) * 0.1}px) translate(${cursorOffset.x * 1.0}px, ${cursorOffset.y * -0.7}px)`
          }}
        ></div>

        <div className="container mx-auto px-6 md:px-12 relative z-10">
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-end mb-16 gap-12">
            <div className="max-w-4xl">
              <Reveal>
                  <SectionNav activeId="culture" />
                  <h2 className="text-5xl md:text-6xl text-brand-black font-bold mb-8 leading-none font-display">
                    {content.cultural.headline}
                  </h2>
                  <p className="text-brand-gunmetal text-lg leading-relaxed border-l-4 border-brand-teal pl-6 font-medium">
                    {content.cultural.subheading}
                  </p>
              </Reveal>
            </div>
          </div>

          {/* Grouped Horizontal Grid - Visually Divided */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 relative mb-16">
             {/* Center Divider for Desktop */}
             <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-brand-gunmetal/20 -translate-x-1/2"></div>

             {/* Studio Output Column */}
             <div>
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-brand-gunmetal/10">
                    <Disc className="w-4 h-4 text-brand-teal" />
                    <h3 className="font-mono text-sm uppercase tracking-widest text-brand-gunmetal">Studio Output</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {releases.map((item, idx) => (
                        <Reveal key={item.id} delay={idx * 100}>
                           <MusicCard item={item} onClick={() => onOpenMusic(item)} />
                        </Reveal>
                    ))}
                </div>
             </div>

             {/* Broadcast Column */}
             <div>
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-brand-gunmetal/10">
                    <Mic2 className="w-4 h-4 text-brand-teal" />
                    <h3 className="font-mono text-sm uppercase tracking-widest text-brand-gunmetal">Sessions</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {mixes.map((item, idx) => (
                        <Reveal key={item.id} delay={idx * 100 + 200}>
                           <MusicCard item={item} onClick={() => onOpenMusic(item)} />
                        </Reveal>
                    ))}
                </div>
             </div>
          </div>

          {/* Footer Action */}
          <div className="flex justify-center">
             <Reveal>
                <Button 
                   onClick={() => navigate('/archive', { state: { filter: 'recordings' } })}
                   variant="outline" 
                   className="!border-brand-gunmetal !text-brand-gunmetal lg:hover:!border-brand-teal lg:hover:!border-2 lg:hover:!text-orange-600 group !px-12"
                >
                   <span className="flex items-center gap-2">Explore Audio Database <ArrowRight className="w-4 h-4 lg:group-hover:translate-x-1 transition-transform" /></span>
                </Button>
             </Reveal>
          </div>

        </div>
    </section>
  );
};
