import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Reveal } from '../Reveal';
import { ParallaxImage } from '../ParallaxImage';
import { Button } from '../Button';
import { ArrowRight } from 'lucide-react';
import { ContentState, WorkItem } from '../../types';
import { SectionNav } from './SectionNav';
import { useSmoothCursorParallax } from '../../context/MouseContext';

interface WorkProps {
  content: ContentState;
  smoothScrollY: number;
  onOpenProject: (project: WorkItem) => void;
}

// --- WORK SECTION COMPONENT ---
// Highlights selected projects with parallax imagery.
export const Work: React.FC<WorkProps> = ({ content, smoothScrollY, onOpenProject }) => {
  const cursorOffset = useSmoothCursorParallax(25, 0.04);
  const navigate = useNavigate();
  const spotlightIds = content.spotlight?.events ?? [];
  const spotlightItems = spotlightIds
    .map((id) => content.work.find((item) => String(item.id) === String(id)))
    .filter((item): item is WorkItem => Boolean(item));
  const itemsToRender = spotlightItems.length
    ? spotlightItems.slice(0, 4)
    : content.work.slice(0, 4);
  const eventsHeadline = content.events?.headline || 'Immersive Environments';
  const eventsSubheading = (content.events?.subheading || '').trim();

  return (
    <section id="work" className="py-24 bg-neutral-200 relative overflow-hidden text-brand-black">
      
      {/* Background Parallax Shape - Cursor reactive */}
      <div
        className="absolute left-0 top-0 w-1/3 h-2/3 bg-neutral-300/50"
        style={{
          transform: `translateY(${(smoothScrollY - 1500) * 0.1}px) translate(${cursorOffset.x * -0.8}px, ${cursorOffset.y * 0.6}px)`
        }}
      ></div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        
        {/* Header */}
        <Reveal>
          <div className="flex justify-between items-center mb-16">
             <div>
                <SectionNav activeId="work" />
                <h2 className="text-5xl md:text-6xl text-brand-black font-bold mb-8 leading-none font-display">{eventsHeadline}</h2>
                {eventsSubheading ? (
                  <p className="text-brand-gunmetal text-lg leading-relaxed border-l-4 border-brand-teal pl-6 font-medium">
                    {eventsSubheading}
                  </p>
                ) : null}
             </div>
          </div>
        </Reveal>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {itemsToRender.map((item, idx) => (
            // Staggered Layout: Every 2nd item is pushed down
            <Reveal key={item.id} delay={idx * 150} className={idx % 2 !== 0 ? 'md:translate-y-24' : ''}>
              <div 
                className="group cursor-pointer"
                onClick={() => onOpenProject(item)}
              >
                {/* Image Component with built-in parallax */}
                <ParallaxImage 
                  src={item.image} 
                  alt={item.title}
                  className="aspect-[4/3] w-full shadow-lg border border-neutral-300 lg:group-hover:border-brand-teal transition-colors"
                />
                
                {/* Project Details */}
                <div className="pt-6 flex justify-between items-start border-b border-brand-gunmetal/20 pb-6 lg:group-hover:border-brand-teal transition-colors relative">
                  {/* Animated Underline */}
                  <div className="absolute bottom-[-1px] left-0 w-0 h-[1px] bg-brand-teal lg:group-hover:w-full transition-all duration-500 ease-out"></div>
                  
                  <div>
                    <h3 className="text-xl text-brand-black font-bold mb-1 lg:group-hover:text-brand-teal transition-colors translate-x-0 lg:group-hover:translate-x-2 duration-300 font-display">{item.title}</h3>
                    <p className="text-brand-gunmetal/80 text-sm lg:group-hover:text-brand-black transition-colors">{item.description}</p>
                  </div>
                  <span className="font-mono text-xs text-brand-gunmetal/60 uppercase tracking-widest lg:group-hover:text-brand-black transition-colors">{item.category}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Footer Action */}
        <div className="flex justify-center md:justify-end mt-24 md:mt-0">
           <Reveal>
              <Button 
                onClick={() => navigate('/archive')} 
                variant="outline" 
                className="!border-brand-gunmetal !text-brand-gunmetal lg:hover:!border-brand-teal lg:hover:!border-2 lg:hover:!text-orange-600 group"
              >
                 <span className="flex items-center gap-2">View Full Archive <ArrowRight className="w-4 h-4 lg:group-hover:translate-x-1 transition-transform" /></span>
              </Button>
           </Reveal>
        </div>

      </div>
    </section>
  );
};
