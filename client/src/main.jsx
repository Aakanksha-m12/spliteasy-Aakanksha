import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { initSentry } from './lib/sentry.js';
import App from './App.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { AuthProvider } from './lib/auth.jsx';
import { PrefsProvider } from './lib/prefs.jsx';
import './styles/base.css';
import './styles/palettes.css';
import './styles/auth.css';
import './styles/app.css';

// No-op unless VITE_SENTRY_DSN is set at build time.
initSentry();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <PrefsProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </PrefsProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
