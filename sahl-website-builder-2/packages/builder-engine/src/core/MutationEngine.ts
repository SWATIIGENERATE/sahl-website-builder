import { NodeId, BuilderNode } from '../types';
import { DirtyStateManager } from '../state/DirtyState';

export class JSONMutationEngine {
  private store: Map<NodeId, BuilderNode> = new Map();
  private dirtyState: DirtyStateManager;

  constructor(dirtyState: DirtyStateManager) {
    this.dirtyState = dirtyState;
  }

  public load(nodes: BuilderNode[]) {
    this.store.clear();
    nodes.forEach(n => this.store.set(n.id, n));
    this.dirtyState.markClean();
  }

  public getNode(id: NodeId): BuilderNode | undefined {
    return this.store.get(id);
  }

  public updateNode(id: NodeId, data: Partial<BuilderNode['data']>) {
    const node = this.store.get(id);
    if (node) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      node.data = { ...node.data, ...data } as any;
      this.dirtyState.markDirty();
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public insertNode(parentId: NodeId, node: BuilderNode, index?: number) {
    this.store.set(node.id, node);
    // In a real implementation, you would update the parent's children array here
    this.dirtyState.markDirty();
  }

  public removeNode(id: NodeId) {
    this.store.delete(id);
    // Also remove from parent
    this.dirtyState.markDirty();
  }
}
