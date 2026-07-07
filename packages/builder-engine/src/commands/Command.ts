import { NodeId, BuilderNode } from '../types';

export interface CommandContext {
  getNode: (id: NodeId) => BuilderNode | undefined;
  updateNode: (id: NodeId, data: Partial<BuilderNode['data']>) => void;
  insertNode: (parentId: NodeId, node: BuilderNode, index?: number) => void;
  removeNode: (id: NodeId) => void;
}

export interface Command {
  id: string;
  name: string;
  execute: (context: CommandContext) => void;
  undo: (context: CommandContext) => void;
  serialize: () => string; // For collaborative editing sync
}
