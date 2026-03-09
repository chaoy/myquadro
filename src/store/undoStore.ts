import { create } from 'zustand';
import type { QuadroModel } from '../model/types';

const MAX_HISTORY = 50;

interface UndoState {
  past: QuadroModel[];
  future: QuadroModel[];
  /** Call before a model mutation to save the current state */
  pushSnapshot: (model: QuadroModel) => void;
  undo: () => QuadroModel | null;
  redo: () => QuadroModel | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
}

export const useUndoStore = create<UndoState>((set, get) => ({
  past: [],
  future: [],

  pushSnapshot: (model) => {
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), model],
      future: [], // Clear redo stack on new action
    }));
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return null;
    const previous = state.past[state.past.length - 1];
    // We don't push the "current" here — the caller must provide it
    set((s) => ({
      past: s.past.slice(0, -1),
    }));
    return previous;
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return null;
    const next = state.future[state.future.length - 1];
    set((s) => ({
      future: s.future.slice(0, -1),
    }));
    return next;
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
  clear: () => set({ past: [], future: [] }),
}));
