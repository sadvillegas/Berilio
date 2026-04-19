import React from 'react';
import { Cpu, Aperture, Disc } from 'lucide-react';

interface SectionNavProps {
  activeId: string;
}

export const SectionNav: React.FC<SectionNavProps> = ({ activeId }) => {
  const sections = [
    { id: 'services', label: '01 / Capabilities', icon: Cpu },
    { id: 'work', label: '02 / Work', icon: Aperture },
    { id: 'culture', label: '03 / Music', icon: Disc }
  ];

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-3 font-mono text-sm md:text-xs uppercase tracking-widest mb-6 select-none">
      {sections.map((section, idx) => {
        const isActive = section.id === activeId;
        const Icon = section.icon;

        return (
          <React.Fragment key={section.id}>
            <div className="flex items-center gap-2">
              {isActive && (
                <Icon className={`w-5 h-5 md:w-5 md:h-5 text-brand-teal ${activeId === 'culture' ? 'animate-spin-slow' : ''}`} />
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