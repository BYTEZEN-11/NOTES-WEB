import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotesProvider } from './context/NotesContext.jsx';
import { FeatureFlagProvider } from './shared/featureFlags.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import ThemeProvider from './features/theme-shortcuts/ThemeProvider.jsx';
import PWAInit from './features/pwa-i18n/PWAInit.jsx';
import { initErrorReporter } from './features/observability/errorReporter.js';
import './styles/global.css';

initErrorReporter();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <FeatureFlagProvider>
          <ThemeProvider>
            <AuthProvider>
              <NotesProvider>
                <App />
                <Toaster position="bottom-right" toastOptions={{ duration: 2500 }} />
                <PWAInit />
              </NotesProvider>
            </AuthProvider>
          </ThemeProvider>
        </FeatureFlagProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
