import { Command, CommandContext } from '../commands/Command';

export class HistoryManager {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  private context: CommandContext;

  constructor(context: CommandContext) {
    this.context = context;
  }

  public push(command: Command) {
    this.undoStack.push(command);
    this.redoStack = []; // Clear redo stack on new action
  }

  public undo(): boolean {
    const command = this.undoStack.pop();
    if (!command) return false;
    
    command.undo(this.context);
    this.redoStack.push(command);
    return true;
  }

  public redo(): boolean {
    const command = this.redoStack.pop();
    if (!command) return false;
    
    command.execute(this.context);
    this.undoStack.push(command);
    return true;
  }
}
