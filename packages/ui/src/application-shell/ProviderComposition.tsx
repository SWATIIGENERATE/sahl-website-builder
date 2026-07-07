import React, { ReactNode } from 'react';

interface ProviderCompositionProps {
  providers: React.JSXElementConstructor<{ children: ReactNode }>[];
  children: ReactNode;
}

export const ProviderComposition = ({ providers, children }: ProviderCompositionProps) => {
  return providers.reduceRight(
    (acc, Provider) => <Provider>{acc}</Provider>,
    children
  );
};
