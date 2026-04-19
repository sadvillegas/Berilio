import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useContent } from '../context/ContentContext';
import { useSmoothCursorParallax } from '../context/MouseContext';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { ArrowRight, Clock, Cpu, Disc } from 'lucide-react';
import { api } from '../services/api';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { socialLinks } from '../utils/socialLinks';

const EVENT_TYPES = ['Conference', 'Launch', 'Activation', 'Installation', 'Technical Direction', 'Private'];
const MUSIC_TYPES = ['Mixing & Mastering', 'Sonic Branding', 'Artist Curation', 'Label Inquiry', 'Audio Post', 'Other'];

// Validation schema for contact form
const contactFormSchema = yup.object({
  name: yup.string().required('Name is required').min(2, 'Name must be at least 2 characters').max(255, 'Name is too long'),
  company: yup.string().max(255, 'Company name is too long'),
  email: yup.string().required('Email is required').email('Please enter a valid email address').max(255, 'Email is too long'),
  phone: yup.string().max(50, 'Phone number is too long'),
  eventDate: yup.string().nullable(),
  budget: yup.string().max(100, 'Budget description is too long'),
  projectType: yup.string().nullable(),
  details: yup.string().max(5000, 'Details are too long'),
}).required();

interface ContactFormData {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  eventDate?: string;
  budget?: string;
  projectType?: string;
  details?: string;
}

// --- CONTACT PAGE COMPONENT ---
export const Contact: React.FC = () => {
  const { content } = useContent();
  const location = useLocation();
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [activeModality, setActiveModality] = useState<'events' | 'music'>('events');
  const smoothScrollY = useSmoothScroll();
  const [time, setTime] = useState<string>("");
  const { contact } = content;

  // Smooth cursor parallax for background elements
  const cursorOffset = useSmoothCursorParallax(25, 0.04);

  const currentTypes = activeModality === 'events' ? EVENT_TYPES : MUSIC_TYPES;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<ContactFormData>({
    resolver: yupResolver(contactFormSchema),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      eventDate: '',
      budget: '',
      projectType: '',
      details: '',
    },
  });

  const projectType = watch('projectType');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    const nextModality = mode === 'music' ? 'music' : mode === 'events' ? 'events' : null;
    if (nextModality) {
      setActiveModality(nextModality);
    }

    const presetType = params.get('type');
    const targetTypes = (nextModality || activeModality) === 'music' ? MUSIC_TYPES : EVENT_TYPES;
    if (presetType && targetTypes.includes(presetType)) {
      setValue('projectType', presetType);
    }
  }, [location.search, activeModality, setValue]);

  // --- HANDLERS ---
  const onSubmit = async (data: ContactFormData) => {
    setFormState('submitting');

    try {
      await api.submitInquiry({
        name: data.name,
        email: data.email,
        company: data.company,
        phone: data.phone,
        interest: activeModality === 'events' ? 'event' : 'music',
        eventType: data.projectType,
        date: data.eventDate,
        budget: data.budget,
        message: data.details || `Project inquiry for ${data.projectType || 'general project'}`,
        source: 'full_form',
      });

      setFormState('success');
      reset();
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error('Contact form submission error:', err);
      }
      setFormState('idle');
      alert('Failed to submit form. Please try again or contact us directly at hello@berilio.com');
    }
  };

  // --- EFFECTS ---
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Australia/Melbourne' }));
    }, 1000);
    setTime(new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Australia/Melbourne' }));

    return () => {
      clearInterval(timer);
    };
  }, []);


  return (
    <div className="min-h-screen bg-brand-black text-white pt-40 pb-24 relative overflow-hidden">
      
      {/* --- BACKGROUND FX --- Cursor reactive */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none z-0"
        style={{
          transform: `translate(${cursorOffset.x * 0.3}px, ${cursorOffset.y * 0.2}px)`
        }}
      ></div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        
        {/* --- HEADER SECTION --- */}
        <div className="mb-24 relative">
             <Reveal>
               <div className="flex items-center gap-3 mb-8">
                 <div className="w-2 h-2 bg-brand-teal animate-pulse"></div>
                 <span className="font-mono text-xs text-brand-teal uppercase tracking-widest">Commission Status:</span>
                 <span className="font-mono text-xs uppercase tracking-widest">{contact.status}</span>
               </div>
               <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-white leading-[0.9] mb-12">
                 Start a <span className="text-brand-teal">Project.</span>
               </h1>
               <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start md:items-end max-w-4xl">
                   <p className="text-xl text-neutral-400 font-light leading-relaxed border-l border-brand-teal pl-6 flex-1">
                     We operate at the intersection of technical rigor and atmospheric design. Initialize the intake sequence below or establish direct contact via secure channels.
                   </p>
               </div>
             </Reveal>
        </div>

        {/* --- MAIN CONTENT GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-neutral-800 bg-neutral-900/10 backdrop-blur-sm">
          
          {/* LEFT COLUMN: CONTACT DETAILS */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-neutral-800">
             <div className="grid grid-cols-1 divide-y divide-neutral-800">
                 
                 {/* 1. Email */}
                 <div className="p-8 lg:hover:bg-white/5 transition-colors group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-0 bg-brand-teal lg:group-hover:h-full transition-all duration-300"></div>
                    <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest mb-2 block lg:group-hover:text-brand-teal transition-colors">General Enquiries</span>
                    <a href={`mailto:${contact.email}`} className="text-2xl font-display font-bold lg:hover:text-brand-teal transition-colors block mb-2 break-all">{contact.email}</a>
                    <span className="text-neutral-600 text-xs font-mono">ENCRYPTED // 2048-BIT</span>
                 </div>

                 {/* 2. Phone */}
                 <div className="p-8 lg:hover:bg-white/5 transition-colors group relative overflow-hidden">
                     <div className="absolute top-0 left-0 w-1 h-0 bg-brand-teal lg:group-hover:h-full transition-all duration-300"></div>
                     <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest mb-2 block lg:group-hover:text-brand-teal transition-colors">Direct Line</span>
                     <p className="text-xl font-bold mb-1">{contact.phone}</p>
                     <p className="text-neutral-600 text-xs font-mono">MON-FRI, 09:00 - 18:00 AEST</p>
                 </div>

                 {/* 3. HQ Location */}
                 <div className="p-8 lg:hover:bg-white/5 transition-colors group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-0 bg-brand-teal lg:group-hover:h-full transition-all duration-300"></div>
                    <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest mb-2 block lg:group-hover:text-brand-teal transition-colors">Global HQ</span>
                    <address className="not-italic text-lg text-neutral-300 leading-relaxed font-display whitespace-pre-wrap">
                       {contact.address}
                    </address>
                    <div className="mt-6 flex items-center gap-3 text-xs font-mono text-brand-teal border border-brand-teal/20 bg-brand-teal/5 py-2 px-3 w-fit">
                       <Clock className="w-3 h-3 animate-pulse" />
                       <span>MEL {time}</span>
                    </div>
                 </div>

                 {/* 4. Social Links */}
                 <div className="p-8 bg-neutral-900/50">
                    <span className="font-mono text-xs text-neutral-500 uppercase tracking-widest mb-4 block">Signal Channels</span>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map((social, i) => (
                        <a 
                          key={social.label} 
                          href={social.href} 
                          title={social.label}
                          className="w-10 h-10 flex items-center justify-center border border-neutral-700 text-neutral-400 bg-brand-black hover:border-brand-teal hover:text-brand-teal hover:bg-brand-teal/10 transition-all duration-300 transform hover:scale-110"
                        >
                          <social.icon className="w-4 h-4" />
                        </a>
                      ))}
                    </div>
                 </div>
             </div>
          </div>

          {/* RIGHT COLUMN: INTAKE FORM */}
          <div className="lg:col-span-8 p-8 md:p-12 lg:p-16 relative bg-neutral-900/20">
             
             <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-brand-teal/0 via-brand-teal/40 to-brand-teal/0"></div>

             <div className="flex items-center justify-between mb-12">
                <h3 className="font-mono text-sm uppercase tracking-widest text-neutral-300 flex items-center gap-3">
                    <span className="w-2 h-2 bg-brand-teal"></span>
                    Project_Intake_Form_v2.1
                </h3>
                <div className="hidden md:flex gap-1">
                    {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-neutral-600 rounded-full"></div>)}
                </div>
             </div>

             {formState === 'success' ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-24 animate-in fade-in duration-500">
                    <div className="w-24 h-24 bg-brand-teal/10 border border-brand-teal/30 rounded-full flex items-center justify-center mb-6">
                      <ArrowRight className="w-10 h-10 text-brand-teal -rotate-45" />
                    </div>
                    <h3 className="text-3xl font-bold mb-4 font-display text-white">Transmission Received</h3>
                    <p className="text-neutral-300 max-w-md font-light">Our production team will review your brief. Expect a secure communique within 24 hours.</p>
                    <Button onClick={() => setFormState('idle')} variant="text" className="mt-12 text-brand-teal border-b border-brand-teal/30 pb-1 rounded-none hover:border-brand-teal">Initialize New Transmission</Button>
                </div>
             ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
                    
                    {/* MODALITY SELECTOR */}
                    <div className="group relative">
                        <label className="text-[10px] font-mono uppercase text-neutral-300 mb-4 block">Operation // Primary Modality</label>
                        <div className="flex gap-4">
                            <button 
                                type="button"
                                onClick={() => setActiveModality('events')}
                                className={`flex-1 flex items-center justify-center gap-3 p-4 border font-mono text-xs uppercase tracking-widest transition-all duration-300 ${
                                    activeModality === 'events' 
                                    ? 'bg-brand-teal border-brand-teal text-white' 
                                    : 'bg-transparent border-neutral-600 text-neutral-300 hover:border-neutral-400'
                                }`}
                            >
                                <Cpu className={`w-4 h-4 ${activeModality === 'events' ? 'animate-pulse' : ''}`} />
                                Event Production
                            </button>
                            <button 
                                type="button"
                                onClick={() => setActiveModality('music')}
                                className={`flex-1 flex items-center justify-center gap-3 p-4 border font-mono text-xs uppercase tracking-widest transition-all duration-300 ${
                                    activeModality === 'music' 
                                    ? 'bg-brand-teal border-brand-teal text-white' 
                                    : 'bg-transparent border-neutral-600 text-neutral-300 hover:border-neutral-400'
                                }`}
                            >
                                <Disc className={`w-4 h-4 ${activeModality === 'music' ? 'animate-spin-slow' : ''}`} />
                                Music Production
                            </button>
                        </div>
                    </div>

                    {/* Row 1: Identity */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Identity // Full Name</label>
                            <input 
                              {...register('name')}
                              placeholder="ENTER NAME" 
                              className={`w-full bg-transparent border-b ${errors.name ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.name && (
                              <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                            )}
                        </div>
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Organization // Company</label>
                            <input 
                              {...register('company')}
                              placeholder="ENTER COMPANY" 
                              className={`w-full bg-transparent border-b ${errors.company ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.company && (
                              <p className="text-red-500 text-xs mt-1">{errors.company.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Row 2: Contact Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Comms // Email Address</label>
                            <input 
                              type="email"
                              {...register('email')}
                              placeholder="ENTER EMAIL" 
                              className={`w-full bg-transparent border-b ${errors.email ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.email && (
                              <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                            )}
                        </div>
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Signal // Phone Number (Optional)</label>
                            <input 
                              type="tel"
                              {...register('phone')}
                              placeholder="ENTER PHONE" 
                              className={`w-full bg-transparent border-b ${errors.phone ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.phone && (
                              <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Row 3: Event Specs (Date & Budget) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Timeline // Preferred Date</label>
                            <input 
                              type="date"
                              {...register('eventDate')}
                              placeholder="DD/MM/YYYY" 
                              className={`w-full bg-transparent border-b ${errors.eventDate ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.eventDate && (
                              <p className="text-red-500 text-xs mt-1">{errors.eventDate.message}</p>
                            )}
                        </div>
                        <div className="group relative">
                            <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Resources // Est. Budget (Optional)</label>
                            <input 
                              {...register('budget')}
                              placeholder="ENTER BUDGET" 
                              className={`w-full bg-transparent border-b ${errors.budget ? 'border-red-500' : 'border-neutral-600'} py-3 text-xl font-display focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-600 text-white`}
                            />
                            {errors.budget && (
                              <p className="text-red-500 text-xs mt-1">{errors.budget.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Project Type Radio Grid - Dynamic */}
                    <div className="group relative">
                        <label className="text-[10px] font-mono uppercase text-neutral-300 mb-4 block">Classification // {activeModality === 'events' ? 'Event' : 'Service'} Type</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {currentTypes.map(type => (
                                <label key={type} className={`border ${projectType === type ? 'border-brand-teal bg-brand-teal/5' : 'border-neutral-600'} p-4 cursor-pointer lg:hover:border-brand-teal lg:hover:bg-brand-teal/5 transition-all flex items-center gap-3 group/item`}>
                                    <div className="w-4 h-4 border border-neutral-400 rounded-sm flex items-center justify-center lg:group-hover/item:border-brand-teal">
                                        <input 
                                          type="radio" 
                                          {...register('projectType')}
                                          value={type}
                                          className="appearance-none w-2 h-2 bg-brand-teal opacity-0 checked:opacity-100 transition-opacity" 
                                        />
                                    </div>
                                    <span className="text-xs font-mono uppercase text-neutral-200 lg:group-hover/item:text-white">{type}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Detailed Scope */}
                    <div className="group relative">
                        <label className="absolute -top-6 left-0 text-[10px] font-mono uppercase text-neutral-300 group-focus-within:text-brand-teal transition-colors">Parameters // Vision & Scope</label>
                        <textarea 
                          rows={4}
                          {...register('details')}
                          placeholder="Describe the scale, timeline, and technical requirements..." 
                          className={`w-full bg-neutral-900/60 border ${errors.details ? 'border-red-500' : 'border-neutral-600'} p-4 text-lg font-light focus:outline-none focus:border-brand-teal transition-colors placeholder:text-neutral-500 text-white resize-none`}
                        ></textarea>
                        {errors.details && (
                          <p className="text-red-500 text-xs mt-1">{errors.details.message}</p>
                        )}
                    </div>

                    <div className="pt-8 flex justify-end">
                        <Button 
                          type="submit" 
                          variant="primary" 
                          className="w-full md:w-auto px-12 py-4"
                          disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : 'Initialize Project'}
                        </Button>
                    </div>
                </form>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
