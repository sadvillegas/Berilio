/**
 * Sentry Error Tracking Configuration
 */

let isInitialized = false;

export const initSentry = () => {
  if (isInitialized || import.meta.env.DEV) {
    return;
  }

  // Only initialize in production
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    import('@sentry/react').then((Sentry) => {
      Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        integrations: [
          Sentry.browserTracingIntegration(),
          Sentry.replayIntegration({
            maskAllText: true,
            blockAllMedia: true,
          }),
        ],
        tracesSampleRate: 0.1, // 10% of transactions
        replaysSessionSampleRate: 0.1, // 10% of sessions
        replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors
        environment: import.meta.env.MODE,
      });
      isInitialized = true;
    }).catch((error) => {
      console.warn('Failed to initialize Sentry:', error);
    });
  }
};

export const captureException = (error: Error, context?: Record<string, unknown>) => {
  if (isInitialized) {
    import('@sentry/react').then((Sentry) => {
      Sentry.captureException(error, {
        contexts: {
          custom: context || {},
        },
      });
    });
  } else if (import.meta.env.DEV) {
    console.error('Error (would be sent to Sentry in production):', error, context);
  }
};

export const captureMessage = (message: string, level: 'info' | 'warning' | 'error' = 'info') => {
  if (isInitialized) {
    import('@sentry/react').then((Sentry) => {
      Sentry.captureMessage(message, level);
    });
  } else if (import.meta.env.DEV) {
    console.log(`[${level.toUpperCase()}] ${message}`);
  }
};

