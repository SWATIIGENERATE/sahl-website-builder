import type { SectionMetadata } from '../types';

export const ColumnsMetadata: SectionMetadata = {
  id: 'columns',
  name: 'Columns',
  description: 'Presentational Columns component',
  category: 'layout',
  icon: 'columns-icon',
  thumbnail: '/thumbnails/columns.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
