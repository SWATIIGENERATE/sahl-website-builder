import type { Section, Block } from '@restaurant/types';

export interface SectionMetadata {
  id: string;
  name: string;
  description: string;
  category: 'layout' | 'content' | 'media' | 'marketing' | 'functional' | 'footer';
  icon: string;
  thumbnail: string;
  defaultConfig: Partial<Section>;
  inspectorMetadata: Record<string, unknown>;
}

export interface BaseSectionProps {
  section: Section;
  className?: string;
}

export interface BaseBlockProps {
  block: Block;
  className?: string;
}
