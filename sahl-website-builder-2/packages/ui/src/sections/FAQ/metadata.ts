import type { SectionMetadata } from '../types';

export const FAQMetadata: SectionMetadata = {
  id: 'faq',
  name: 'FAQ',
  description: 'Presentational FAQ component',
  category: 'functional',
  icon: 'faq-icon',
  thumbnail: '/thumbnails/faq.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
