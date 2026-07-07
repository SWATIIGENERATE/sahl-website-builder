import { Website, Page, Section, Block } from '@restaurant/types';

export type NodeId = string;
export type NodeType = 'website' | 'page' | 'section' | 'block';

export interface BuilderNode {
  id: NodeId;
  type: NodeType;
  data: Website | Page | Section | Block;
}
