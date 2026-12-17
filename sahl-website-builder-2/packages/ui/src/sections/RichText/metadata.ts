import type { SectionMetadata } from '../types';

export const RichTextMetadata: SectionMetadata = {
  id: 'richtext',
  name: 'RichText',
  description: 'Presentational RichText component',
  category: 'content',
  icon: 'richtext-icon',
  thumbnail: '/thumbnails/richtext.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
