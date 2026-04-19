import React from 'react';

interface ModalBaseProps {
  isOpen: boolean;
  onClose: () => void;
  isClosing?: boolean;
  isDragging?: boolean;
  children: React.ReactNode;
  containerClassName?: string;
  backdropClassName?: string;
  containerStyle?: React.CSSProperties;
  showHandle?: boolean;
  handleProps?: React.HTMLAttributes<HTMLDivElement>;
  handleClassName?: string;
  handleIndicatorClassName?: string;
}

export const ModalBase: React.FC<ModalBaseProps> = ({
  isOpen,
  onClose,
  isClosing = false,
  isDragging = false,
  children,
  containerClassName = '',
  backdropClassName = '',
  containerStyle,
  showHandle = false,
  handleProps,
  handleClassName = '',
  handleIndicatorClassName = 'bg-neutral-800'
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-end md:items-center justify-center pointer-events-none transition-opacity duration-300 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`absolute inset-0 backdrop-blur-sm pointer-events-auto transition-all duration-300 ${
          isDragging ? 'bg-black/50' : 'bg-black/80'
        } ${!isDragging && !isClosing ? 'animate-fade-in' : ''} ${backdropClassName}`}
        onClick={onClose}
      ></div>

      <div
        className={`pointer-events-auto relative z-10 transition-transform duration-300 ${
          !isDragging && !isClosing ? 'animate-slide-up md:animate-zoom-in' : ''
        } ${isClosing ? 'md:scale-95' : ''} ${containerClassName}`}
        style={containerStyle}
      >
        {showHandle && (
          <div
            {...handleProps}
            className={`w-full -mt-6 pt-6 pb-6 flex justify-center md:hidden cursor-grab active:cursor-grabbing touch-none ${handleClassName}`}
          >
            <div className={`w-12 h-1 ${handleIndicatorClassName} rounded-full`}></div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
