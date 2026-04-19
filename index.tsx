import React from 'react';
import ReactDOM from 'react-dom/client';
import './src/index.css';
import App from './App';
import { ContentProvider } from './context/ContentContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initPerformanceMonitoring } from './utils/performance';
import { initSentry } from './utils/sentry';

// Initialize Sentry error tracking
try {
  initSentry();
} catch (e) {
  console.error('Sentry initialization error:', e);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Initialize performance monitoring
try {
  initPerformanceMonitoring();
} catch (e) {
  console.error('Performance monitoring initialization error:', e);
}

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <ContentProvider>
        <App />
      </ContentProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
