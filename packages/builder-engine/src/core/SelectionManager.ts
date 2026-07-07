import { NodeId } from '../types';

export class SelectionManager {
  private selectedIds: Set<NodeId> = new Set();
  private listeners: Set<(ids: NodeId[]) => void> = new Set();

  public select(id: NodeId, multi: boolean = false) {
    if (!multi) this.selectedIds.clear();
    this.selectedIds.add(id);
    this.notify();
  }

  public deselect(id: NodeId) {
    this.selectedIds.delete(id);
    this.notify();
  }

  public clear() {
    this.selectedIds.clear();
    this.notify();
  }

  public getSelection(): NodeId[] {
    return Array.from(this.selectedIds);
  }

  public subscribe(listener: (ids: NodeId[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const ids = this.getSelection();
    this.listeners.forEach(l => l(ids));
  }
}
