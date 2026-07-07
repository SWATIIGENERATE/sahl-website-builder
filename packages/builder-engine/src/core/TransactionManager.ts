import { Command } from '../commands/Command';
import { HistoryManager } from './HistoryManager';

export class TransactionManager {
  private activeTransaction: Command[] | null = null;
  private history: HistoryManager;

  constructor(history: HistoryManager) {
    this.history = history;
  }

  public beginTransaction() {
    if (this.activeTransaction) {
      throw new Error("Transaction already in progress");
    }
    this.activeTransaction = [];
  }

  public commitTransaction(name: string) {
    if (!this.activeTransaction) {
      throw new Error("No active transaction to commit");
    }
    
    // In a real implementation, you'd compose these into a single composite command
    const compositeCommand: Command = {
      id: crypto.randomUUID(),
      name,
      execute: (ctx) => this.activeTransaction!.forEach(cmd => cmd.execute(ctx)),
      undo: (ctx) => [...this.activeTransaction!].reverse().forEach(cmd => cmd.undo(ctx)),
      serialize: () => JSON.stringify({ type: 'transaction', name })
    };

    this.history.push(compositeCommand);
    this.activeTransaction = null;
  }

  public rollbackTransaction() {
    this.activeTransaction = null;
  }
}
