import React, { useEffect, useState } from 'react';
import { X, Play, Pause, ExternalLink, SkipBack, SkipForward } from 'lucide-react';
import { MusicItem } from '../types';
import { Button } from './Button';
import { useSwipeable } from '../hooks/useSwipeable';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { OptimizedImage } from './OptimizedImage';
import { ModalBase } from './ModalBase';

interface MusicPlayerModalProps {
  track: MusicItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const MusicPlayerModal: React.FC<MusicPlayerModalProps> = ({ track, isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const { handlers, styles, isDragging, isClosing, animateAndClose } = useSwipeable({ onClose, isOpen });
  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (isOpen) {
        setIsPlaying(true);
        setProgress(0);
    } else {
        setIsPlaying(false);
    }
  }, [isOpen]);

  // Simulate progress bar
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
        interval = setInterval(() => {
            setProgress(prev => (prev >= 100 ? 0 : prev + 0.5));
        }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleClose = () => {
    animateAndClose();
  };

  if (!isOpen || !track) return null;

  const isMix = track.type === 'mix';

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      isClosing={isClosing}
      isDragging={isDragging}
      containerClassName="w-full md:max-w-xl bg-neutral-900 border-t md:border border-neutral-700 shadow-2xl p-6 md:p-8 rounded-t-3xl md:rounded-lg"
      containerStyle={window.innerWidth < 768 ? styles : {}}
      backdropClassName={isDragging ? '!bg-black/40' : '!bg-black/60'}
      showHandle
      handleProps={handlers}
    >
      <button onClick={handleClose} className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors p-2 z-20 hidden md:block">
        <X className="w-5 h-5" />
      </button>

      <div className="flex gap-4 md:gap-6 items-center mb-8">
        {/* Album Art */}
        <div className="w-20 h-20 md:w-32 md:h-32 bg-neutral-800 border border-neutral-700 relative shrink-0 rounded-md md:rounded-none overflow-hidden">
          <OptimizedImage
            src={track.image}
            alt={track.title}
            fit="cover"
            quality={90}
            aspectRatio="1/1"
            className="w-full h-full"
            responsive={true}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <span className={`text-[10px] font-mono uppercase px-2 py-0.5 border rounded mb-2 inline-block ${isMix ? 'border-brand-teal text-brand-teal' : 'border-neutral-600 text-neutral-400'}`}>
            {isMix ? 'Broadcast' : 'Release'}
          </span>
          <h3 className="text-xl md:text-2xl font-display font-bold text-white leading-tight mb-1 truncate">{track.title}</h3>
          <p className="text-neutral-400 font-mono text-sm truncate">{track.artist}</p>
          <p className="text-neutral-600 text-xs mt-1">{track.catalogNumber}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4 mb-8">
        {/* Scrubber */}
        <div className="h-1 bg-neutral-800 w-full relative cursor-pointer group py-2" onClick={(e) => {
          // Basic hit area expansion
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          setProgress((x / rect.width) * 100);
        }}>
          <div className="absolute top-1/2 -translate-y-1/2 left-0 h-1 w-full bg-neutral-800 rounded-full"></div>
          <div className="absolute top-1/2 -translate-y-1/2 left-0 h-1 bg-brand-teal transition-all duration-100 relative rounded-full" style={{ width: `${progress}%` }}>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md"></div>
          </div>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-neutral-500">
          <span>0{Math.floor(progress / 10)}:{(Math.floor(progress * 0.6) % 60).toString().padStart(2, '0')}</span>
          <span>04:20</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-8">
          <SkipBack className="w-6 h-6 text-neutral-500 hover:text-white cursor-pointer active:scale-90 transition-transform" />
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 bg-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform text-black shadow-lg"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>
          <SkipForward className="w-6 h-6 text-neutral-500 hover:text-white cursor-pointer active:scale-90 transition-transform" />
        </div>
      </div>

      {/* External Links */}
      <div className="grid grid-cols-2 gap-4 pb-4 md:pb-0">
        {isMix ? (
          <Button className="!bg-provider-soundcloud !border-provider-soundcloud !text-white hover:brightness-110 col-span-2 justify-center !py-3">
            Listen on SoundCloud <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button className="!bg-provider-bandcamp !border-provider-bandcamp !text-white hover:brightness-110 col-span-2 justify-center !py-3">
            Buy on Bandcamp <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>

    </ModalBase>
  );
};
