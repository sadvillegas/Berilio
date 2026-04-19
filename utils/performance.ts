/**
 * Performance Monitoring and Web Vitals Tracking
 */

interface WebVitals {
  name: string;
  value: number;
  id: string;
  delta: number;
  entries: PerformanceEntry[];
}

type MetricCallback = (metric: WebVitals) => void;

/**
 * Report Web Vitals to analytics service
 */
export const reportWebVitals = (onPerfEntry?: MetricCallback) => {
  if (onPerfEntry && typeof onPerfEntry === 'function') {
    import('web-vitals').then(({ onCLS, onFID, onFCP, onLCP, onTTFB, onINP }) => {
      onCLS(onPerfEntry);
      onFID(onPerfEntry);
      onFCP(onPerfEntry);
      onLCP(onPerfEntry);
      onTTFB(onPerfEntry);
      onINP(onPerfEntry);
    }).catch(() => {
      // web-vitals not available, use fallback
      console.warn('web-vitals package not available');
    });
  }
};

/**
 * Custom performance marks
 */
export const performanceMarks = {
  start: (name: string) => {
    if ('performance' in window && 'mark' in performance) {
      performance.mark(`${name}-start`);
    }
  },
  
  end: (name: string) => {
    if ('performance' in window && 'mark' in performance) {
      performance.mark(`${name}-end`);
      try {
        performance.measure(name, `${name}-start`, `${name}-end`);
        const measure = performance.getEntriesByName(name)[0];
        return measure.duration;
      } catch (e) {
        console.warn('Performance measure failed:', e);
        return null;
      }
    }
    return null;
  },
  
  measure: (name: string, startMark: string, endMark: string) => {
    if ('performance' in window && 'measure' in performance) {
      try {
        performance.measure(name, startMark, endMark);
        const measure = performance.getEntriesByName(name)[0];
        return measure.duration;
      } catch (e) {
        console.warn('Performance measure failed:', e);
        return null;
      }
    }
    return null;
  },
};

/**
 * Track page load performance
 */
export const trackPageLoad = () => {
  if ('performance' in window && 'getEntriesByType' in performance) {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    if (navigation) {
      const metrics = {
        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcp: navigation.connectEnd - navigation.connectStart,
        request: navigation.responseStart - navigation.requestStart,
        response: navigation.responseEnd - navigation.responseStart,
        dom: navigation.domContentLoadedEventEnd - navigation.domLoading,
        load: navigation.loadEventEnd - navigation.loadEventStart,
        total: navigation.loadEventEnd - navigation.fetchStart,
      };
      
      // Log in development, send to analytics in production
      if (import.meta.env.DEV) {
        console.log('Page Load Metrics:', metrics);
      } else {
        // Send to analytics service
        // Example: analytics.track('page_load', metrics);
      }
      
      return metrics;
    }
  }
  return null;
};

/**
 * Monitor long tasks (main thread blocking)
 */
export const monitorLongTasks = () => {
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn('Long task detected:', {
              duration: entry.duration,
              startTime: entry.startTime,
            });
            
            // In production, send to monitoring service
            if (import.meta.env.PROD) {
              // Example: monitoring.reportLongTask(entry);
            }
          }
        }
      });
      
      observer.observe({ entryTypes: ['longtask'] });
      return () => observer.disconnect();
    } catch (e) {
      console.warn('Long task monitoring not supported:', e);
    }
  }
  return () => {};
};

/**
 * Initialize performance monitoring
 */
export const initPerformanceMonitoring = () => {
  // Track page load
  if (document.readyState === 'complete') {
    trackPageLoad();
  } else {
    window.addEventListener('load', trackPageLoad);
  }
  
  // Monitor long tasks
  const disconnectLongTasks = monitorLongTasks();
  
  // Report Web Vitals
  reportWebVitals((metric) => {
    if (import.meta.env.DEV) {
      console.log('Web Vital:', metric.name, metric.value);
    } else {
      // Send to Sentry
      import('../utils/sentry').then(({ captureMessage }) => {
        captureMessage(`Web Vital: ${metric.name} = ${metric.value}`, 'info');
      });
    }
  });
  
  return disconnectLongTasks;
};

