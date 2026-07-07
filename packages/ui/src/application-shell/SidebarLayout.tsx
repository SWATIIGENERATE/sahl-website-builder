import React, { ReactNode } from 'react';

interface SidebarLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  sidebarWidth?: string;
}

export const SidebarLayout = ({ sidebar, children, sidebarWidth = '250px' }: SidebarLayoutProps) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <aside style={{ width: sidebarWidth, flexShrink: 0, borderRight: '1px solid #dee2e6' }}>
        {sidebar}
      </aside>
      <main style={{ flex: 1, minWidth: 0, overflow: 'auto' }}>
        {children}
      </main>
    </div>
  );
};
