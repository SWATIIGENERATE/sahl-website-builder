import type { SectionMetadata } from '../types';

export const FooterMetadata: SectionMetadata = {
  id: 'footer',
  name: 'Footer',
  description: 'Presentational Footer component',
  category: 'footer',
  icon: 'footer-icon',
  thumbnail: '/thumbnails/footer.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
