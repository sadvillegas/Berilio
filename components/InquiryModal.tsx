import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, ArrowRight, Check, Zap } from 'lucide-react';
import { Button } from './Button';
import { useSwipeable } from '../hooks/useSwipeable';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { api } from '../services/api';
import { ModalBase } from './ModalBase';

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  presetInterest?: 'event' | 'music' | 'other';
}

interface InquiryFormData {
  name: string;
  email: string;
  interest: 'event' | 'music' | 'other';
  message: string;
}

// Validation schema
const inquirySchema = yup.object({
  name: yup.string().required('Name is required').min(2, 'Name must be at least 2 characters').max(255, 'Name is too long'),
  email: yup.string().required('Email is required').email('Please enter a valid email address').max(255, 'Email is too long'),
  interest: yup.string().oneOf(['event', 'music', 'other'], 'Please select an interest type').required('Interest type is required'),
  message: yup.string().required('Message is required').min(10, 'Message must be at least 10 characters').max(5000, 'Message is too long'),
}).required();

export const InquiryModal: React.FC<InquiryModalProps> = ({ isOpen, onClose, presetInterest }) => {
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const { handlers, styles, isDragging, isClosing, animateAndClose } = useSwipeable({ onClose, isOpen });
  useLockBodyScroll(isOpen);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError: setFormError,
  } = useForm<InquiryFormData>({
    resolver: yupResolver(inquirySchema),
    defaultValues: {
      name: '',
      email: '',
      interest: 'event',
      message: '',
    },
  });

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      reset({
        name: '',
        email: '',
        interest: presetInterest ?? 'event',
        message: '',
      });
      return;
    }

    const timeout = setTimeout(() => {
      setIsSuccess(false);
      reset();
    }, 300);

    return () => clearTimeout(timeout);
  }, [isOpen, presetInterest, reset]);

  const onSubmit = async (data: InquiryFormData) => {
    try {
      await api.submitInquiry({
        ...data,
        source: 'express',
      });

      setIsSuccess(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit inquiry. Please try again.';
      setFormError('root', { message: errorMessage });
      if (import.meta.env.DEV) {
        console.error('Inquiry submission error:', err);
      }
    }
  };

  const handleDetailedRedirect = () => {
    onClose();
    navigate('/contact');
  };

  const handleClose = () => {
    animateAndClose();
  };

  if (!isOpen) return null;

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      isClosing={isClosing}
      isDragging={isDragging}
      containerClassName="relative w-full max-h-[90dvh] md:h-auto md:max-w-md bg-neutral-900 border-t md:border border-neutral-800 p-8 md:p-10 shadow-2xl flex flex-col md:block rounded-t-3xl md:rounded-lg overflow-y-auto"
      containerStyle={window.innerWidth < 768 ? styles : {}}
      backdropClassName={isDragging ? '!bg-black/60 !backdrop-blur-none' : '!bg-black/80 !backdrop-blur-sm'}
      showHandle
      handleProps={handlers}
      handleClassName="-mt-8 pt-8 pb-6"
      handleIndicatorClassName="bg-neutral-800"
    >
      <button
        onClick={handleClose}
        className="absolute top-6 right-6 text-neutral-500 hover:text-white transition-colors p-2 hidden md:block"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Header Section */}
      <div className="mb-8 pointer-events-none md:pointer-events-auto">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-brand-teal" />
          <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Fast Track</span>
        </div>
        <h2 className="text-3xl font-display font-bold text-white leading-tight">
          {isSuccess ? "Transmission Sent." : "Express Interest."}
        </h2>
        {!isSuccess && (
          <p className="text-neutral-400 text-sm mt-2 font-light">
            Connect with our team quickly. We usually respond within 4 hours.
          </p>
        )}
      </div>

      {isSuccess ? (
        <div className="text-center py-8">
          <div className="mx-auto w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-6 text-brand-teal animate-in zoom-in duration-300">
            <Check className="w-8 h-8" />
          </div>
          <p className="text-neutral-400 mb-8 leading-relaxed text-sm">
            We have received your signal. <br/>
            A producer will be in touch via email.
          </p>
          <Button onClick={handleClose} fullWidth className="!bg-white !text-black">Return to Site</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <div>
              <input
                {...register('name')}
                className={`w-full bg-neutral-800 border ${errors.name ? 'border-red-500' : 'border-neutral-700'} text-white p-3 focus:outline-none focus:border-brand-teal transition-colors rounded-none placeholder:text-neutral-500 font-display`}
                placeholder="Your Name"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
              )}
            </div>
            <div>
              <input
                type="email"
                {...register('email')}
                className={`w-full bg-neutral-800 border ${errors.email ? 'border-red-500' : 'border-neutral-700'} text-white p-3 focus:outline-none focus:border-brand-teal transition-colors rounded-none placeholder:text-neutral-500 font-display`}
                placeholder="Email Address"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>
            <div>
              <select
                {...register('interest')}
                className={`w-full bg-neutral-800 border ${errors.interest ? 'border-red-500' : 'border-neutral-700'} text-white p-3 focus:outline-none focus:border-brand-teal transition-colors rounded-none font-display appearance-none cursor-pointer`}
              >
                <option value="event">Event Production</option>
                <option value="music">Music / Audio Services</option>
                <option value="other">General Inquiry</option>
              </select>
              {errors.interest && (
                <p className="text-red-500 text-xs mt-1">{errors.interest.message}</p>
              )}
            </div>
            <div>
              <textarea
                {...register('message')}
                rows={2}
                className={`w-full bg-neutral-800 border ${errors.message ? 'border-red-500' : 'border-neutral-700'} text-white p-3 focus:outline-none focus:border-brand-teal transition-colors rounded-none placeholder:text-neutral-500 font-display resize-none`}
                placeholder="How can we help?"
              />
              {errors.message && (
                <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>
              )}
            </div>
          </div>

          {errors.root && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm mb-4">
              {errors.root.message}
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            className="!mt-8"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </Button>

          {/* Bridge to Full Contact Form */}
          <div className="text-center pt-4 border-t border-neutral-800 mt-6 pb-6 md:pb-0">
            <p className="text-neutral-500 text-xs mb-3">Have a detailed RFP or Project Brief?</p>
            <button
              type="button"
              onClick={handleDetailedRedirect}
              className="text-brand-silver hover:text-brand-teal text-xs uppercase tracking-widest border-b border-brand-silver/30 hover:border-brand-teal pb-0.5 transition-all"
            >
              Initialize Full Intake Form &rarr;
            </button>
          </div>
        </form>
      )}
    </ModalBase>
  );
};
