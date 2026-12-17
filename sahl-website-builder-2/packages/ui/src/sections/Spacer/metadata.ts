import type { SectionMetadata } from '../types';

export const SpacerMetadata: SectionMetadata = {
  id: 'spacer',
  name: 'Spacer',
  description: 'Presentational Spacer component',
  category: 'layout',
  icon: 'spacer-icon',
  thumbnail: '/thumbnails/spacer.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
