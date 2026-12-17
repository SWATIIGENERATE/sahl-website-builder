import type { SectionMetadata } from '../types';

export const TestimonialsMetadata: SectionMetadata = {
  id: 'testimonials',
  name: 'Testimonials',
  description: 'Presentational Testimonials component',
  category: 'marketing',
  icon: 'testimonials-icon',
  thumbnail: '/thumbnails/testimonials.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
