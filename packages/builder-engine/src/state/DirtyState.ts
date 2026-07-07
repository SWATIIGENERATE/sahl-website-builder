export class DirtyStateManager {
  private isDirty: boolean = false;
  private lastSavedTimestamp: number = Date.now();
  private listeners: Set<(isDirty: boolean) => void> = new Set();

  public markDirty() {
    if (!this.isDirty) {
      this.isDirty = true;
      this.notify();
    }
  }

  public markClean() {
    if (this.isDirty) {
      this.isDirty = false;
      this.lastSavedTimestamp = Date.now();
      this.notify();
    }
  }

  public getIsDirty() {
    return this.isDirty;
  }

  public subscribe(listener: (isDirty: boolean) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(l => l(this.isDirty));
  }
}
