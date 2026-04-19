import React, { useState, useEffect, lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useContent } from './context/ContentContext';
import { MouseProvider } from './context/MouseContext';
import { Navigation } from './components/Navigation';
import { Reveal } from './components/Reveal';
import { ChromaticDistortionFilters } from './components/effects';
import { Settings as SettingsIcon } from 'lucide-react';
import { WorkItem, MusicItem } from './types';
import { socialLinks } from './utils/socialLinks';

// Lazy load pages
const Home = lazy(() => import('./pages/Home').then(module => ({ default: module.Home })));
const Archive = lazy(() => import('./pages/Archive').then(module => ({ default: module.Archive })));
const About = lazy(() => import('./pages/About').then(module => ({ default: module.About })));
const Contact = lazy(() => import('./pages/Contact').then(module => ({ default: module.Contact })));

// Lazy load modals
const InquiryModal = lazy(() => import('./components/InquiryModal').then(module => ({ default: module.InquiryModal })));
const ProjectModal = lazy(() => import('./components/ProjectModal').then(module => ({ default: module.ProjectModal })));
const MusicPlayerModal = lazy(() => import('./components/MusicPlayerModal').then(module => ({ default: module.MusicPlayerModal })));
const AdminPanel = lazy(() => import('./components/AdminPanel').then(module => ({ default: module.AdminPanel })));

// Loading fallback component
const LoadingSpinner = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-neutral-300 z-50">
    <div className="w-8 h-8 border-2 border-brand-teal border-t-transparent rounded-full animate-spin"></div>
  </div>
);

// --- UTILITIES ---
// Automatically scrolls window to top when location changes
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// --- MAIN APPLICATION COMPONENT ---
const App: React.FC = () => {
  useContent(); // Initialize content context (content is used by child components)
  
  // Modal States
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [inquiryPreset, setInquiryPreset] = useState<'event' | 'music' | 'other'>();
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  
  // Content Modal States
  const [selectedProject, setSelectedProject] = useState<WorkItem | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<MusicItem | null>(null);

  // Handlers
  const openInquiry = (interest?: 'event' | 'music' | 'other') => {
    setInquiryPreset(interest);
    setIsInquiryOpen(true);
  };
  const closeInquiry = () => {
    setIsInquiryOpen(false);
    setInquiryPreset(undefined);
  };

  const openProject = (project: WorkItem) => setSelectedProject(project);
  const closeProject = () => setSelectedProject(null);

  const openMusic = (track: MusicItem) => setSelectedTrack(track);
  const closeMusic = () => setSelectedTrack(null);

  // Keyboard Shortcut for Admin Panel (Cmd/Ctrl + .)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '.') {
        e.preventDefault();
        setIsAdminOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);


  return (
    <MouseProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-neutral-300 text-brand-gunmetal selection:bg-brand-teal selection:text-white font-sans relative overflow-x-hidden">

          {/* SVG Filters for chromatic effects */}
          <ChromaticDistortionFilters />

          {/* Global FX Layer: Noise Texture */}
          <div className="fixed inset-0 z-0 bg-noise pointer-events-none opacity-20 mix-blend-multiply"></div>

          {/* Global Navigation & Modals */}
          <Navigation onInquire={openInquiry} />

          <Suspense fallback={null}>
            <InquiryModal isOpen={isInquiryOpen} onClose={closeInquiry} presetInterest={inquiryPreset} />
            <ProjectModal
              isOpen={!!selectedProject}
              onClose={closeProject}
              project={selectedProject}
              onRequestDeck={() => {
                closeProject();
                openInquiry();
              }}
            />
            <MusicPlayerModal isOpen={!!selectedTrack} onClose={closeMusic} track={selectedTrack} />
            <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
          </Suspense>

          {/* Routing Configuration */}
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={
                <Home
                  onOpenInquiry={openInquiry}
                  onOpenProject={openProject}
                  onOpenMusic={openMusic}
                />
              } />
              <Route path="/archive" element={
                <Archive
                  onOpenProject={openProject}
                  onOpenMusic={openMusic}
                />
              } />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          {/* Global Footer */}
          <footer className="bg-brand-black border-t border-brand-gunmetal pt-24 pb-12 relative overflow-hidden z-10">
            {/* Footer Accent Line */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-teal pointer-events-none"></div>

            <div className="container mx-auto px-6 md:px-12 relative z-10">
              <Reveal>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-24">

                  {/* Brand Identity */}
                  <div className="col-span-1 md:col-span-2">
                    <h2 className="text-3xl font-bold text-white mb-6 uppercase tracking-tight font-display">Berilio<span className="text-brand-teal">.</span></h2>
                    <p className="text-brand-silver font-mono text-xs max-w-xs leading-relaxed">
                      ENGINEERED EXPERIENCES.<br/>
                      MELBOURNE / GLOBAL OPERATIONS.
                    </p>
                  </div>

                  {/* Social Links */}
                  <div>
                    <h4 className="font-mono text-xs text-brand-gunmetal uppercase mb-6">Social</h4>
                    <div className="flex gap-4 flex-wrap">
                      {socialLinks.map((social) => (
                        <a
                          key={social.label}
                          href={social.href}
                          title={social.label}
                          className="text-brand-silver lg:hover:text-brand-teal transition-all duration-200 lg:hover:scale-110 transform"
                        >
                          <social.icon className="w-5 h-5" />
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div>
                    <h4 className="font-mono text-xs text-brand-gunmetal uppercase mb-6">Contact</h4>
                    <a href="mailto:hello@berilio.com" className="text-lg text-white lg:hover:text-brand-teal transition-colors block mb-2">
                      hello@berilio.com
                    </a>
                    <p className="text-brand-silver/50 text-xs">+61 (0) 3 9123 4567</p>
                  </div>
                </div>
              </Reveal>

              {/* Sub-Footer / Legal */}
              <div className="border-t border-brand-gunmetal/30 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-brand-gunmetal">
                <p>© {new Date().getFullYear()} BERILIO PRODUCTION LTD.</p>
                <div className="flex gap-8 items-center">
                  <span className="lg:hover:text-brand-silver cursor-pointer transition-colors">PRIVACY POLICY</span>
                  <span className="lg:hover:text-brand-silver cursor-pointer transition-colors">TERMS & CONDITIONS</span>

                  {/* Admin Trigger (Hidden UI) */}
                  <button
                    onClick={() => setIsAdminOpen(true)}
                    className="opacity-20 lg:hover:opacity-100 transition-opacity flex items-center gap-1"
                    title="Admin Login"
                  >
                    <SettingsIcon className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </footer>

        </div>
      </Router>
    </MouseProvider>
  );
};

export default App;
