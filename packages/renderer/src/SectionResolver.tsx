import React, { useMemo } from 'react';
import type { Section } from '@restaurant/types';
import { useRendererContext } from './RendererContext';
import { ErrorBoundary } from './ErrorBoundary';
import { UnknownComponentFallback } from './UnknownComponentFallback';

export const SectionResolver = ({ section }: { section: Section }) => {
  const { sectionRegistry } = useRendererContext();
  
  const Component = useMemo(() => sectionRegistry.get(section.layout) || UnknownComponentFallback, [section.layout, sectionRegistry]);

  return (
    <ErrorBoundary>
      {/* eslint-disable-next-line react-hooks/static-components */}
      <Component section={section} />
    </ErrorBoundary>
  );
};
