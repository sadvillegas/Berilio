import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ExternalLink } from 'lucide-react';
import { ServiceItem } from '../types';
import { useSwipeable } from '../hooks/useSwipeable';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { getIconByName } from '../utils/iconMap';
import { OptimizedImage } from './OptimizedImage';
import { ModalBase } from './ModalBase';
import { resolveServiceCtaAction } from '../utils/serviceCta';

interface ServicePackagesModalProps {
  service: ServiceItem | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenInquiry?: (interest?: 'event' | 'music' | 'other') => void;
}

export const ServicePackagesModal: React.FC<ServicePackagesModalProps> = ({
  service,
  isOpen,
  onClose,
  onOpenInquiry
}) => {
  const { handlers, styles, isDragging, isClosing, animateAndClose } = useSwipeable({ onClose, isOpen });
  useLockBodyScroll(isOpen);
  const navigate = useNavigate();

  const handleClose = () => {
    animateAndClose();
  };

  if (!isOpen || !service) return null;

  const isMusic = service.type === 'music';
  const packages = service.packages || [];

  const handleCtaAction = (action: ReturnType<typeof resolveServiceCtaAction>) => {
    if (action.type === 'inquiry') {
      onOpenInquiry?.(action.interest);
      handleClose();
      return;
    }

    if (action.type === 'contact') {
      const search = action.mode === 'general' ? '' : `?mode=${action.mode}`;
      handleClose();
      navigate(`/contact${search}`);
      return;
    }

    if (action.type === 'external') {
      window.open(action.href, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      isClosing={isClosing}
      isDragging={isDragging}
      containerClassName="w-full md:max-w-4xl bg-black border-t md:border border-neutral-200/30 shadow-2xl rounded-none"
      containerStyle={window.innerWidth < 768 ? styles : {}}
      showHandle
      handleProps={handlers}
    >
      <button onClick={handleClose} className="absolute top-4 right-4 text-neutral-500 hover:text-orange-600 transition-colors p-2 z-20 hidden md:block">
        <X className="w-5 h-5" />
      </button>

      <div className="max-h-[80vh] md:max-h-[75vh] overflow-y-auto px-6 pt-8 pb-12 md:px-12 md:pt-10 md:pb-14">
          <div className="flex items-start gap-6 pb-8 mb-8">
            <div className="w-12 h-12 border border-neutral-700 flex items-center justify-center text-brand-teal">
              {getIconByName(service.iconName, 'w-5 h-5')}
            </div>
            <div className="flex-1">
              <span className={`text-[10px] font-mono uppercase tracking-widest ${isMusic ? 'text-brand-teal' : 'text-neutral-400'}`}>
                {isMusic ? 'Music Service' : 'Event Service'}
              </span>
              <h3 className="text-2xl md:text-3xl font-display font-bold text-white mt-3">{service.title}</h3>
              <p className="text-sm text-neutral-400 mt-4 max-w-xl">{service.description}</p>
            </div>
          </div>

          <div className="space-y-8">
            {packages.length === 0 ? (
              <p className="text-sm text-neutral-300">Packages coming soon. Contact us for custom options.</p>
            ) : (
              packages.map((pkg, index) => {
                const ctaAction = resolveServiceCtaAction(pkg.ctaUrl);

                return (
                  <div key={pkg.id || `${service.id}-pkg-${index}`} className="rounded-none p-6 md:p-8 bg-neutral-950">
                  {pkg.image && (
                    <div className="mb-6 rounded-none overflow-hidden bg-neutral-950">
                      <OptimizedImage
                        src={pkg.image}
                        alt={pkg.name || 'Service package'}
                        aspectRatio="16/9"
                        quality={85}
                        className="w-full"
                        responsive={true}
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-display text-white">{pkg.name || 'Service Package'}</h4>
                      {pkg.description && <p className="text-sm text-neutral-400 mt-2">{pkg.description}</p>}
                    </div>
                    {pkg.price && (
                      <span className="text-[10px] font-mono uppercase tracking-widest text-brand-teal border border-brand-teal/40 px-2 py-1">
                        {pkg.price}
                      </span>
                    )}
                  </div>

                  {pkg.bullets?.length ? (
                    <ul className="mt-4 space-y-2 text-sm text-neutral-300 list-disc list-inside">
                      {pkg.bullets.map((bullet, index) => (
                        <li key={`${pkg.id}-bullet-${index}`}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-6 flex flex-wrap gap-5 text-[11px] font-mono uppercase tracking-widest text-neutral-400">
                    {pkg.duration && <span>DURATION: {pkg.duration}</span>}
                    {pkg.notes && <span>NOTES: {pkg.notes}</span>}
                  </div>

                  {pkg.ctaUrl && ctaAction.type !== 'none' && (
                    <div className="mt-6">
                      {ctaAction.type === 'external' ? (
                        <a
                          href={pkg.ctaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center px-8 py-4 text-sm font-mono uppercase tracking-wider transition-all duration-300 border bg-white border-white text-black lg:hover:bg-brand-teal lg:hover:border-brand-teal lg:hover:text-white font-bold"
                        >
                          {pkg.ctaLabel || 'Request Details'} <ExternalLink className="w-4 h-4 ml-2" />
                        </a>
                      ) : (
                        <button
                          onClick={() => handleCtaAction(ctaAction)}
                          className="inline-flex items-center justify-center px-8 py-4 text-sm font-mono uppercase tracking-wider transition-all duration-300 border bg-white border-white text-black lg:hover:bg-brand-teal lg:hover:border-brand-teal lg:hover:text-white font-bold"
                        >
                          {pkg.ctaLabel || 'Request Details'} <ExternalLink className="w-4 h-4 ml-2" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                );
              })
            )}
          </div>
      </div>
    </ModalBase>
  );
};
