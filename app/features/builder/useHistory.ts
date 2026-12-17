import { useCallback, useRef, useState } from "react";

/**
 * Undo / redo for the draft. Quick edits in a row (typing) are merged into
 * one step, so undo goes back a word or a change, not a letter.
 */
export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });
  const lastPush = useRef(0);

  const set = useCallback((updater: (prev: T) => T) => {
    setState((h) => {
      const next = updater(h.present);
      if (next === h.present) return h;
      const now = Date.now();
      const merge = now - lastPush.current < 700;
      lastPush.current = now;
      return { past: merge ? h.past : [...h.past.slice(-60), h.present], present: next, future: [] };
    });
  }, []);

  const reset = useCallback((value: T) => setState({ past: [], present: value, future: [] }), []);
  const undo = useCallback(
    () =>
      setState((h) => (h.past.length ? { past: h.past.slice(0, -1), present: h.past.at(-1)!, future: [h.present, ...h.future] } : h)),
    [],
  );
  const redo = useCallback(
    () => setState((h) => (h.future.length ? { past: [...h.past, h.present], present: h.future[0]!, future: h.future.slice(1) } : h)),
    [],
  );

  return { value: state.present, set, reset, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
