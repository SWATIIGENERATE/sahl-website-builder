import { BuilderNode } from '../types';

export class ClipboardManager {
  private clipboardData: BuilderNode[] = [];

  public copy(nodes: BuilderNode[]) {
    // Deep clone to avoid reference issues
    this.clipboardData = JSON.parse(JSON.stringify(nodes));
  }

  public getPasteData(): BuilderNode[] {
    // Generate new IDs for pasted nodes
    return this.clipboardData.map(node => ({
      ...node,
      id: crypto.randomUUID(),
      data: {
        ...node.data,
        id: crypto.randomUUID()
      }
    }));
  }

  public hasData(): boolean {
    return this.clipboardData.length > 0;
  }
}
