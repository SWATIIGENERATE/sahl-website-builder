

export type BuilderEventType = 'NODE_ADDED' | 'NODE_REMOVED' | 'NODE_UPDATED' | 'SELECTION_CHANGED' | 'HISTORY_CHANGED';

export interface BuilderEvent {
  type: BuilderEventType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any;
  timestamp: number;
}

export class BuilderEventEmitter {
  private listeners: Map<BuilderEventType, Set<(event: BuilderEvent) => void>> = new Map();

  public on(type: BuilderEventType, listener: (event: BuilderEvent) => void) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(listener);
    return () => this.listeners.get(type)!.delete(listener);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public emit(type: BuilderEventType, payload: any) {
    const event: BuilderEvent = { type, payload, timestamp: Date.now() };
    if (this.listeners.has(type)) {
      this.listeners.get(type)!.forEach(l => l(event));
    }
  }
}
