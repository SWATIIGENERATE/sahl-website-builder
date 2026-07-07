import React from 'react';
import type { Section } from '@restaurant/types';

export type SectionComponent = React.ComponentType<{ section: Section }>;

export class SectionRegistry {
  private registry = new Map<string, SectionComponent>();

  register(type: string, component: SectionComponent) {
    if (this.registry.has(type)) {
      console.warn(`Section type ${type} is already registered. Overwriting.`);
    }
    this.registry.set(type, component);
  }

  get(type: string): SectionComponent | undefined {
    return this.registry.get(type);
  }
}
