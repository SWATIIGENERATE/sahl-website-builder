import type { SectionMetadata } from '../types';

export const GridMetadata: SectionMetadata = {
  id: 'grid',
  name: 'Grid',
  description: 'Presentational Grid component',
  category: 'layout',
  icon: 'grid-icon',
  thumbnail: '/thumbnails/grid.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
