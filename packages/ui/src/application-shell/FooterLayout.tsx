import React, { ReactNode } from 'react';
import { Container } from 'react-bootstrap';

interface FooterLayoutProps {
  children?: ReactNode;
}

export const FooterLayout = ({ children }: FooterLayoutProps) => {
  return (
    <footer className="mt-auto py-3 bg-light border-top">
      <Container>
        {children || <span className="text-muted">© {new Date().getFullYear()} Platform</span>}
      </Container>
    </footer>
  );
};
