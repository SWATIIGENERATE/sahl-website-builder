import type { SectionMetadata } from '../types';

export const DividerMetadata: SectionMetadata = {
  id: 'divider',
  name: 'Divider',
  description: 'Presentational Divider component',
  category: 'layout',
  icon: 'divider-icon',
  thumbnail: '/thumbnails/divider.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
