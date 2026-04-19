import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface NavigationProps {
  onInquire: (interest?: 'event' | 'music' | 'other') => void;
}

// --- NAVIGATION COMPONENT ---
// Handles global routing, scroll-aware styling, and mobile menu toggling.
export const Navigation: React.FC<NavigationProps> = ({ onInquire }) => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // --- SCROLL DETECTION ---
  // Shrinks navbar height and adds background opacity on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // --- NAVIGATION HANDLER ---
  const handleNavClick = (target: string) => {
    setIsMobileMenuOpen(false);
    navigate(target);
    // Force scroll to top is also handled by ScrollToTop in App.tsx, 
    // but explicit call ensures immediate feedback for in-page navigation if any.
    window.scrollTo(0, 0); 
  };

  // Keyboard navigation for mobile menu
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    // Trap focus within mobile menu
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
      const focusableElements = mobileMenu.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };

      firstElement?.focus();
      window.addEventListener('keydown', handleEscape);
      window.addEventListener('keydown', handleTab);

      return () => {
        window.removeEventListener('keydown', handleEscape);
        window.removeEventListener('keydown', handleTab);
      };
    }
  }, [isMobileMenuOpen]);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Archive', path: '/archive' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <nav 
        role="navigation"
        aria-label="Main navigation"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b ${
          scrolled 
            ? 'bg-black border-brand-gunmetal h-16' 
            : 'bg-black border-transparent h-24'
        }`}
      >
        <div className="container mx-auto px-6 md:px-12 flex items-center justify-between h-full">
          <Link to="/" className="flex items-center gap-2 cursor-pointer z-50" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            {/* Logo Mark - Text Only */}
            <span className="text-lg font-bold tracking-tight text-white uppercase">Berilio</span>
          </Link>

          {/* --- DESKTOP MENU --- */}
          <div className="hidden md:flex items-center gap-8 h-full">
            {navItems.map((item) => {
               const isActive = location.pathname === item.path;

               return (
                <button 
                  key={item.label}
                  onClick={() => handleNavClick(item.path)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`Navigate to ${item.label}`}
                  className={`text-sm font-medium transition-colors relative group h-full flex items-center w-fit ${
                    isActive ? 'text-white' : 'text-brand-silver lg:hover:text-orange-600'
                  }`}
                >
                  {item.label}
                  {/* Active Line - White - Sized to label width */}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[4px] bg-white"></span>
                  )}
                  {/* Hover Line - Teal (only if not active) */}
                  {!isActive && (
                    <span className="absolute bottom-0 left-0 w-0 h-[4px] bg-brand-teal transition-all lg:group-hover:w-full"></span>
                  )}
                </button>
               );
            })}
          </div>

          {/* --- RIGHT ACTION AREA --- */}
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={onInquire}
              className="hidden md:inline-flex !py-1.5 !px-4 text-[10px] tracking-[0.35em] !border-transparent text-brand-silver bg-transparent lg:hover:!border-brand-teal lg:hover:text-orange-600"
            >
              Hire Us
            </Button>
            
            {/* Mobile Toggle Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsMobileMenuOpen(!isMobileMenuOpen);
                }
              }}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              className="md:hidden text-white lg:hover:text-brand-teal transition-colors z-50 min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* --- MOBILE MENU OVERLAY --- */}
      <div 
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className={`fixed inset-0 bg-brand-black z-30 transition-transform duration-500 ease-in-out md:hidden flex flex-col justify-center items-center gap-8 ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col items-center gap-8">
           {navItems.map((item) => {
               const isActive = location.pathname === item.path;

               return (
                  <button 
                    key={item.label}
                    onClick={() => handleNavClick(item.path)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleNavClick(item.path);
                      }
                      if (e.key === 'Escape') {
                        setIsMobileMenuOpen(false);
                      }
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={`Navigate to ${item.label}`}
                    className={`text-3xl font-display font-bold transition-colors min-w-[120px] min-h-[44px] flex items-center justify-center ${
                      isActive
                      ? 'text-white' 
                      : 'text-brand-silver lg:hover:text-brand-teal'
                    }`}
                  >
                    {item.label}
                  </button>
               );
           })}
           <div className="w-12 h-1 bg-brand-gunmetal my-4"></div>
           <Button onClick={() => { setIsMobileMenuOpen(false); onInquire(); }} className="!text-lg !px-8 !py-4">
             Hire Us
           </Button>
        </div>
      </div>
    </>
  );
};
