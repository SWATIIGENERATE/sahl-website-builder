import React, { Suspense, ReactNode } from 'react';
import { Spinner, Container } from 'react-bootstrap';

interface LoadingBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export const LoadingBoundary = ({ children, fallback }: LoadingBoundaryProps) => {
  const defaultFallback = (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
      <Spinner animation="border" role="status">
        <span className="visually-hidden">Loading...</span>
      </Spinner>
    </Container>
  );

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  );
};
