import { useState } from 'react';
import { api } from '../services/api';

interface InquirySubmissionData {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  interest: 'event' | 'music' | 'other';
  eventType?: string;
  date?: string;
  details?: string;
  message: string;
  budget?: string;
  source: 'express' | 'full_form';
}

interface UseInquirySubmissionReturn {
  submitInquiry: (data: InquirySubmissionData) => Promise<void>;
  isSubmitting: boolean;
  error: string | null;
  isSuccess: boolean;
  reset: () => void;
}

/**
 * Custom hook for inquiry form submission
 * Handles API calls, loading states, and error handling
 */
export const useInquirySubmission = (): UseInquirySubmissionReturn => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const submitInquiry = async (data: InquirySubmissionData) => {
    setIsSubmitting(true);
    setError(null);
    setIsSuccess(false);

    try {
      await api.submitInquiry(data);
      setIsSuccess(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit inquiry. Please try again.';
      setError(errorMessage);
      if (import.meta.env.DEV) {
        console.error('Inquiry submission error:', err);
      }
      throw err; // Re-throw so form can handle it
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setIsSubmitting(false);
    setError(null);
    setIsSuccess(false);
  };

  return {
    submitInquiry,
    isSubmitting,
    error,
    isSuccess,
    reset,
  };
};

