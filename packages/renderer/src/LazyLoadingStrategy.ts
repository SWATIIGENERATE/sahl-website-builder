import React, { lazy } from 'react';

export const lazyLoadComponent = (importFn: () => Promise<{ default: React.ComponentType<unknown> }>) => {
  return lazy(importFn);
};
