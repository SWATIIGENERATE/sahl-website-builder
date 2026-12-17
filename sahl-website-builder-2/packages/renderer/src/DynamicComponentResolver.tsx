import React, { useMemo } from 'react';
import type { Block } from '@restaurant/types';
import { UnknownComponentFallback } from './UnknownComponentFallback';
import { ErrorBoundary } from './ErrorBoundary';

export const DynamicComponentResolver = ({ block, registry }: { block: Block, registry: Map<string, React.ComponentType<{ block: Block }>> }) => {
  const Component = useMemo(() => registry.get(block.type) || UnknownComponentFallback, [block.type, registry]);

  return (
    <ErrorBoundary>
      {/* eslint-disable-next-line react-hooks/static-components */}
      <Component block={block} />
    </ErrorBoundary>
  );
};
