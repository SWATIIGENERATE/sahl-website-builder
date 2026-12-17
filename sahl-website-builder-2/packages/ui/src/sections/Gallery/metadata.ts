import type { SectionMetadata } from '../types';

export const GalleryMetadata: SectionMetadata = {
  id: 'gallery',
  name: 'Gallery',
  description: 'Presentational Gallery component',
  category: 'media',
  icon: 'gallery-icon',
  thumbnail: '/thumbnails/gallery.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
