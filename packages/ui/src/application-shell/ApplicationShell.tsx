import React, { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ProviderComposition } from './ProviderComposition';
import { ThemeProvider } from './ThemeIntegration';
import { ToastProvider } from './GlobalToastSystem';
import { ModalProvider } from './ModalHost';
import { DrawerProvider } from './DrawerHost';
import { ErrorBoundary } from './ErrorBoundary';
import { LoadingBoundary } from './LoadingBoundary';

interface ApplicationShellProps {
  children: ReactNode;
}

export const ApplicationShell = ({ children }: ApplicationShellProps) => {
  const providers = [
    ThemeProvider,
    ToastProvider,
    ModalProvider,
    DrawerProvider
  ];

  return (
    <BrowserRouter>
      <ErrorBoundary>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <ProviderComposition providers={providers as any}>
          <LoadingBoundary>
            <div className="application-shell d-flex flex-column min-vh-100">
              {children}
            </div>
          </LoadingBoundary>
        </ProviderComposition>
      </ErrorBoundary>
    </BrowserRouter>
  );
};
