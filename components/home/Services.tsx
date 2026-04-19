import React, { useState } from 'react';
import { Reveal } from '../Reveal';
import { getIconByName } from '../../utils/iconMap';
import { Cpu, Disc } from 'lucide-react';
import { ContentState, ServiceItem } from '../../types';
import { SectionNav } from './SectionNav';
import { ServicePackagesModal } from '../ServicePackagesModal';
import { useSmoothCursorParallax } from '../../context/MouseContext';

interface ServicesProps {
  content: ContentState;
  smoothScrollY: number;
  onOpenInquiry?: (interest?: 'event' | 'music' | 'other') => void;
}

// --- SUB-COMPONENT: SERVICE ROW ---
// Individual list item for the service capability grid
// Extracted to prevent re-render glitches and isolate hover logic
// Fixed typing to React.FC to ensure proper handling of 'key' prop when used in lists
const ServiceRow: React.FC<{ service: ServiceItem; index: number; onSelect: (service: ServiceItem) => void }> = ({ service, index, onSelect }) => (
  <Reveal delay={index * 100} threshold={0.2} direction="up">
    <div
      className="group border-t border-neutral-300 lg:hover:border-brand-teal transition-colors duration-200 py-10 pr-6 flex gap-6 relative overflow-hidden cursor-pointer"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(service)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(service);
        }
      }}
    >
      {/* Background Hover Flash */}
      <div className="absolute inset-0 bg-neutral-300 opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"></div>
      
      {/* Index Number */}
      <div className="hidden md:block font-mono text-neutral-400 lg:group-hover:text-brand-teal text-xs transition-all duration-300 relative z-10 pt-1 pl-2">
        {`0${index + 1}`}
      </div>
      
      {/* Content */}
      <div className="flex-1 z-10 relative">
        <div className="flex justify-between items-start mb-3">
           <h3 className="text-xl md:text-2xl text-brand-black font-medium lg:group-hover:translate-x-1 transition-transform duration-300 font-display">
             {service.title}
           </h3>
           <div className="opacity-0 lg:group-hover:opacity-100 lg:group-hover:text-brand-teal transition-all duration-300 transform -rotate-90 lg:group-hover:rotate-0">
              {getIconByName(service.iconName, "w-5 h-5")}
           </div>
        </div>
        <p className="text-brand-gunmetal text-sm font-light leading-relaxed lg:group-hover:text-brand-black transition-colors max-w-sm">
          {service.description}
        </p>
      </div>
    </div>
  </Reveal>
);

// --- SERVICES SECTION COMPONENT ---
// Displays the two-column capability list (Events vs Music)
export const Services: React.FC<ServicesProps> = ({ content, onOpenInquiry }) => {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [isPackagesOpen, setIsPackagesOpen] = useState(false);
  const cursorOffset = useSmoothCursorParallax(25, 0.04);
  const eventServices = content.services.filter((service) => service.type !== 'music').slice(0, 3);
  const musicServices = content.services.filter((service) => service.type === 'music').slice(0, 3);

  const handleOpenPackages = (service: ServiceItem) => {
    setActiveService(service);
    setIsPackagesOpen(true);
  };

  const handleClosePackages = () => {
    setIsPackagesOpen(false);
    setActiveService(null);
  };

  return (
    <>
      <section id="services" className="py-24 bg-neutral-200 relative z-10 text-brand-black overflow-hidden">
        {/* Background decorative elements - Cursor reactive */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-[10%] right-[-5%] w-[20vw] h-[30vh] bg-brand-teal/5 mix-blend-multiply"
            style={{
              transform: `translate(${cursorOffset.x * 0.6}px, ${cursorOffset.y * 0.4}px)`
            }}
          ></div>
          <div
            className="absolute bottom-[5%] left-[-3%] w-[15vw] h-[25vh] bg-neutral-400/10 mix-blend-multiply"
            style={{
              transform: `translate(${cursorOffset.x * -0.5}px, ${cursorOffset.y * 0.3}px)`
            }}
          ></div>
        </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <Reveal>
          {/* Section Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b border-neutral-300 pb-8">
            <div>
              <SectionNav activeId="services" />
              <h2 className="text-4xl text-brand-black font-bold tracking-tight font-display">Systematic Approach</h2>
            </div>
            <p className="font-mono text-xs text-brand-gunmetal/60 mt-4 md:mt-0 max-w-[200px] text-right">
              DUAL-CHANNEL SERVICE DELIVERY
            </p>
          </div>
        </Reveal>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-12">
           
           {/* Left Column: Event Production */}
           <div className="relative">
               <Reveal>
                  <div className="flex items-center gap-3 mb-8">
                     <Cpu className="w-4 h-4 text-brand-teal" />
                     <h3 className="font-mono text-xs uppercase tracking-widest text-brand-gunmetal">Event Production</h3>
                  </div>
               </Reveal>
               <div className="border-neutral-300 pl-0 md:pl-0">
                  {eventServices.map((service, index) => (
                     <ServiceRow key={service.id} service={service} index={index} onSelect={handleOpenPackages} />
                  ))}
               </div>
           </div>

           {/* Right Column: Music Production */}
           <div className="relative mt-12 lg:mt-0">
                {/* Vertical Divider */}
                <div className="absolute top-0 left-0 bottom-0 w-px bg-neutral-300 hidden lg:block -ml-6"></div>
                <Reveal delay={100}>
                  <div className="flex items-center gap-3 mb-8">
                     <Disc className="w-4 h-4 text-brand-teal" />
                     <h3 className="font-mono text-xs uppercase tracking-widest text-brand-gunmetal">Music Production</h3>
                  </div>
               </Reveal>
               <div>
                  {musicServices.map((service, index) => (
                     <ServiceRow key={service.id} service={service} index={index + eventServices.length} onSelect={handleOpenPackages} />
                  ))}
               </div>
           </div>
        </div>
      </div>
    </section>

    <ServicePackagesModal
      service={activeService}
      isOpen={isPackagesOpen}
      onClose={handleClosePackages}
      onOpenInquiry={onOpenInquiry}
    />
    </>
  );
};
