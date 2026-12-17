import type { SectionMetadata } from '../types';

export const MapMetadata: SectionMetadata = {
  id: 'map',
  name: 'Map',
  description: 'Presentational Map component',
  category: 'functional',
  icon: 'map-icon',
  thumbnail: '/thumbnails/map.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
