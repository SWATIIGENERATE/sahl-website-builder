import type { SectionMetadata } from '../types';

export const ImageMetadata: SectionMetadata = {
  id: 'image',
  name: 'Image',
  description: 'Presentational Image component',
  category: 'media',
  icon: 'image-icon',
  thumbnail: '/thumbnails/image.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
