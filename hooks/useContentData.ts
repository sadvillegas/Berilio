import useSWR from 'swr';
import { ContentState } from '../types';
import { api } from '../services/api';

/**
 * SWR hook for content data with automatic revalidation
 * Provides caching, deduplication, and background updates
 */
export const useContentData = () => {
  const { data, error, isLoading, mutate } = useSWR<ContentState>(
    'content',
    () => api.getContent(),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 5000, // Dedupe requests within 5 seconds
      refreshInterval: 300000, // Refresh every 5 minutes (matches backend cache)
      errorRetryCount: 3,
      errorRetryInterval: 1000,
    }
  );

  return {
    content: data,
    isLoading,
    error,
    mutate, // For manual revalidation
  };
};

