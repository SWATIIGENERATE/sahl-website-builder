import { describe, it, expect, vi } from 'vitest';
import { SelectionManager } from '../../src/core/SelectionManager';

describe('SelectionManager', () => {
  it('should single select a node and notify listeners', () => {
    const sm = new SelectionManager();
    const listener = vi.fn();
    sm.subscribe(listener);

    sm.select('node-1');
    expect(sm.getSelection()).toEqual(['node-1']);
    expect(listener).toHaveBeenCalledWith(['node-1']);
  });

  it('should multi select nodes', () => {
    const sm = new SelectionManager();
    sm.select('node-1');
    sm.select('node-2', true);
    
    expect(sm.getSelection()).toContain('node-1');
    expect(sm.getSelection()).toContain('node-2');
  });
});
