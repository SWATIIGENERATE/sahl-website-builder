import React, { ReactNode } from 'react';
import { Container } from 'react-bootstrap';

interface PageContainerProps {
  children: ReactNode;
  fluid?: boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  className?: string;
}

export const PageContainer = ({ children, fluid = false, className = '' }: PageContainerProps) => {
  return (
    <Container fluid={fluid} className={`py-4 ${className}`}>
      {children}
    </Container>
  );
};
