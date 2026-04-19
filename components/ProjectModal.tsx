import React from 'react';
import { X, ArrowRight, Calendar, MapPin, Layers } from 'lucide-react';
import { WorkItem } from '../types';
import { Button } from './Button';
import { useSwipeable } from '../hooks/useSwipeable';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { ModalBase } from './ModalBase';

interface ProjectModalProps {
  project: WorkItem | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestDeck?: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, isOpen, onClose, onRequestDeck }) => {
  const { handlers, styles, isDragging, isClosing, animateAndClose } = useSwipeable({ onClose, isOpen });
  useLockBodyScroll(isOpen);

  const handleClose = () => {
    animateAndClose();
  };

  if (!isOpen || !project) return null;

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      isClosing={isClosing}
      isDragging={isDragging}
      containerClassName="w-full h-[92dvh] md:h-[90vh] max-w-6xl bg-black md:border border-neutral-200/30 shadow-2xl flex flex-col overflow-hidden rounded-none"
      containerStyle={window.innerWidth < 768 ? styles : {}}
      backdropClassName={isDragging ? '!bg-black/50 !backdrop-blur-md' : '!bg-black/85 !backdrop-blur-md'}
    >
        
        {/* Mobile Handle Overlay - The Drag Zone */}
        <div 
            {...handlers}
            className="absolute top-0 left-0 w-full h-16 z-50 flex justify-center items-start pt-4 md:hidden cursor-grab active:cursor-grabbing touch-none"
        >
             <div className="w-12 h-1 bg-white/20 rounded-full backdrop-blur-sm"></div>
        </div>

        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 md:top-6 md:right-6 z-50 text-white mix-blend-difference bg-black/20 md:bg-transparent rounded-none p-2 md:p-0 hover:scale-110 hover:text-orange-600 transition-transform hidden md:block"
        >
          <X className="w-6 h-6 md:w-8 md:h-8" />
        </button>

        {/* Image Side - Top 40% on Mobile, Left 60% on Desktop */}
        <div className="w-full h-[42vh] md:h-[45vh] relative bg-black shrink-0 pointer-events-none md:pointer-events-auto">
           <img 
             src={project.image} 
             alt={project.title} 
             className="w-full h-full object-cover opacity-90"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent"></div>
           
           {/* Image Overlay Metadata */}
           <div className="absolute bottom-6 left-6 flex gap-4">
              <span className="bg-black/50 backdrop-blur text-white text-[10px] font-mono px-2 py-1 border border-white/20">IMG_RAW</span>
              <span className="bg-brand-teal/80 text-white text-[10px] font-mono px-2 py-1">FINAL_RENDER</span>
           </div>
        </div>

        {/* Content Side - Scrollable Area */}
        <div className="w-full h-full overflow-y-auto bg-black text-white p-6 md:p-12 border-t border-neutral-800 flex flex-col pb-24 md:pb-12">
           
           <div className="mb-auto mt-4 md:mt-0">
             <div className="flex items-center gap-2 mb-6">
                <span className="w-2 h-2 bg-brand-teal animate-pulse"></span>
                <span className="font-mono text-xs text-brand-teal uppercase tracking-widest">Case Study</span>
             </div>

             <h2 className="text-3xl md:text-5xl font-display font-bold leading-[0.9] mb-8">{project.title}</h2>
             
             <div className="grid grid-cols-2 gap-4 md:gap-6 mb-8 border-y border-neutral-800 py-6">
                <div>
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                        <Layers className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Category</span>
                    </div>
                    <p className="text-sm font-medium">{project.category}</p>
                </div>
                <div>
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                        <Calendar className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Year</span>
                    </div>
                    <p className="text-sm font-medium">2024</p>
                </div>
                <div className="col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 text-neutral-500 mb-1">
                        <MapPin className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Location</span>
                    </div>
                    <p className="text-sm font-medium">Melbourne, AU</p>
                </div>
             </div>

             <div className="prose prose-invert prose-sm">
                <p className="text-neutral-400 font-light leading-relaxed">
                   {project.description} This project represents a convergence of technical precision and artistic vision. Our team oversaw the end-to-end production, ensuring that every sonic and visual element aligned with the core narrative.
                </p>
                <p className="text-neutral-400 font-light leading-relaxed mt-4">
                   Key challenges included spatial audio mapping for a non-traditional venue and integrating real-time generative visuals that reacted to the live score.
                </p>
             </div>
           </div>

           <div className="mt-12 pt-8 border-t border-neutral-800">
               <h4 className="font-mono text-xs text-neutral-500 uppercase mb-4">Project Outcome</h4>
               <Button 
                  onClick={() => onRequestDeck && onRequestDeck()}
                  className="w-full !bg-white !text-black hover:!bg-brand-teal hover:!text-white border-none"
                >
                  Request Full Deck <ArrowRight className="w-4 h-4 ml-2" />
               </Button>
           </div>
        </div>

    </ModalBase>
  );
};
