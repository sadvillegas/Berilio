import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ContentState } from '../types';
import { HERO_COPY, SERVICES, WORK_ITEMS, MUSIC_ITEMS, EVENTS_COPY, CULTURAL_COPY, ABOUT_COPY, CONTACT_COPY } from '../constants';
import { api } from '../services/api';

const defaultEventCategories = Array.from(
  new Set(WORK_ITEMS.map((item) => item.category).filter(Boolean))
);

const defaultSpotlight = {
  events: WORK_ITEMS.slice(0, 4).map((item) => item.id ?? ''),
  recordings: MUSIC_ITEMS.filter((item) => item.type === 'release').slice(0, 2).map((item) => item.id ?? ''),
  sessions: MUSIC_ITEMS.filter((item) => item.type === 'mix').slice(0, 2).map((item) => item.id ?? '')
};

// Default Data Source
const defaultContent: ContentState = {
  hero: HERO_COPY,
  services: SERVICES,
  work: WORK_ITEMS,
  eventCategories: defaultEventCategories,
  events: EVENTS_COPY,
  music: MUSIC_ITEMS,
  spotlight: defaultSpotlight,
  cultural: CULTURAL_COPY,
  about: ABOUT_COPY,
  contact: CONTACT_COPY
};

interface ContentContextType {
  content: ContentState;
  updateContent: (newContent: ContentState) => Promise<void>;
  resetContent: () => void;
  isLoading: boolean;
  error: Error | null;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

// Request deduplication
let pendingRequest: Promise<ContentState> | null = null;

// Exponential backoff retry helper
const retryWithBackoff = async <T,>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, baseDelay * Math.pow(2, i)));
    }
  }
  throw new Error('Max retries exceeded');
};

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<ContentState>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load content from API with fallback to localStorage and defaults
  const loadContent = useCallback(async () => {
    // Request deduplication
    if (pendingRequest) {
      try {
        const data = await pendingRequest;
        setContent(data);
        setIsLoading(false);
        setError(null);
        return;
      } catch (err) {
        // If deduplicated request fails, continue with new request
      }
    }

    setIsLoading(true);
    setError(null);

    // Function that creates a new API request on each call (for retries)
    const fetchContent = async (): Promise<ContentState> => {
      try {
        // Try real API first
        const data = await api.getContent();
        
        // Validate structure
        if (data && data.hero && data.services && data.about) {
          return { ...defaultContent, ...data };
        }
      } catch (apiError) {
        // API not available, fall back to localStorage
        if (import.meta.env.DEV) {
          console.debug('API not available, using localStorage fallback');
        }
      }

      // Fallback to localStorage
      try {
        const storedData = localStorage.getItem('berilio_db_mock');
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.hero && parsedData.services && parsedData.about) {
            return { ...defaultContent, ...parsedData };
          }
        }
      } catch (storageError) {
        if (import.meta.env.DEV) {
          console.error('Storage error:', storageError);
        }
      }

      // Final fallback to defaults
      return defaultContent;
    };

    // Create the request promise for deduplication
    pendingRequest = fetchContent();

    try {
      // Retry with backoff - each retry will call fetchContent() which creates a new promise
      const data = await retryWithBackoff(fetchContent, 3, 500);
      setContent(data);
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load content');
      if (import.meta.env.DEV) {
        console.error('Content loading error:', error);
      }
      setError(error);
      setContent(defaultContent); // Graceful degradation
    } finally {
      setIsLoading(false);
      pendingRequest = null;
    }
  }, []);

  useEffect(() => {
    loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // loadContent is stable (useCallback with empty deps), so we only want to run once on mount

  const updateContent = useCallback(async (newContent: ContentState) => {
    setContent(newContent);

    try {
      localStorage.setItem('berilio_db_mock', JSON.stringify(newContent));
    } catch (storageError) {
      if (import.meta.env.DEV) {
        console.warn('Failed to save to localStorage backup:', storageError);
      }
    }

    setError(null);
  }, []);

  const resetContent = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      setContent(defaultContent);
      localStorage.removeItem('berilio_db_mock');
      setIsLoading(false);
    }, 500);
  }, []);

  return (
    <ContentContext.Provider value={{ content, updateContent, resetContent, isLoading, error }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (context === undefined) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
