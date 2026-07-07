import React, { ReactNode } from 'react';

interface ContentContainerProps {
  children: ReactNode;
  maxWidth?: string;
  className?: string;
}

export const ContentContainer = ({ children, maxWidth = '800px', className = '' }: ContentContainerProps) => {
  return (
    <div style={{ maxWidth, margin: '0 auto' }} className={className}>
      {children}
    </div>
  );
};
