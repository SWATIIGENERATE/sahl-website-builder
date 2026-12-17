import type { SectionMetadata } from '../types';

export const CallToActionMetadata: SectionMetadata = {
  id: 'calltoaction',
  name: 'CallToAction',
  description: 'Presentational CallToAction component',
  category: 'marketing',
  icon: 'calltoaction-icon',
  thumbnail: '/thumbnails/calltoaction.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
