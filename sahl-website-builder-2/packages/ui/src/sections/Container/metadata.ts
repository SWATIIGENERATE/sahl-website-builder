import type { SectionMetadata } from '../types';

export const ContainerMetadata: SectionMetadata = {
  id: 'container',
  name: 'Container',
  description: 'Presentational Container component',
  category: 'layout',
  icon: 'container-icon',
  thumbnail: '/thumbnails/container.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
