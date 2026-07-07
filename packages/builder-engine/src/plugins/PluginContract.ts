import { SelectionManager } from '../core/SelectionManager';
import { HistoryManager } from '../core/HistoryManager';
import { BuilderEventEmitter } from '../events/BuilderEvents';

export interface BuilderPluginContext {
  selection: SelectionManager;
  history: HistoryManager;
  events: BuilderEventEmitter;
}

export interface BuilderPlugin {
  id: string;
  name: string;
  version: string;
  initialize: (context: BuilderPluginContext) => void;
  destroy: () => void;
}
