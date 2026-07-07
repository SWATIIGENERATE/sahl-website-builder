import type { SectionMetadata } from '../types';

export const ButtonGroupMetadata: SectionMetadata = {
  id: 'buttongroup',
  name: 'ButtonGroup',
  description: 'Presentational ButtonGroup component',
  category: 'content',
  icon: 'buttongroup-icon',
  thumbnail: '/thumbnails/buttongroup.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
