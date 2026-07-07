import type { SectionMetadata } from '../types';

export const HeroMetadata: SectionMetadata = {
  id: 'hero',
  name: 'Hero',
  description: 'Presentational Hero component',
  category: 'marketing',
  icon: 'hero-icon',
  thumbnail: '/thumbnails/hero.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
