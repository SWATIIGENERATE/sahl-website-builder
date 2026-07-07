import React, { createContext, useContext, ReactNode } from 'react';
import type { Website } from '@restaurant/types';
import { SectionRegistry } from './SectionRegistry';
import { PluginRegistry } from './PluginRegistry';

interface RendererContextType {
  website: Website;
  sectionRegistry: SectionRegistry;
  pluginRegistry: PluginRegistry;
  isEditMode: boolean;
}

const RendererContext = createContext<RendererContextType | null>(null);

export const RendererProvider = ({ 
  website, 
  sectionRegistry, 
  pluginRegistry, 
  isEditMode = false,
  children 
}: RendererContextType & { children: ReactNode }) => {
  return (
    <RendererContext.Provider value={{ website, sectionRegistry, pluginRegistry, isEditMode }}>
      {children}
    </RendererContext.Provider>
  );
};

export const useRendererContext = () => {
  const context = useContext(RendererContext);
  if (!context) {
    throw new Error('useRendererContext must be used within a RendererProvider');
  }
  return context;
};
