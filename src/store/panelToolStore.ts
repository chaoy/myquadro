import { create } from 'zustand';

/**
 * Tracks the panel placement workflow.
 * User clicks 4 coplanar connectors in sequence to define a panel.
 */
interface PanelToolState {
  /** IDs of selected corner connectors (0-4) */
  selectedCorners: string[];
  addCorner: (connectorId: string) => void;
  reset: () => void;
  isComplete: () => boolean;
}

export const usePanelToolStore = create<PanelToolState>((set, get) => ({
  selectedCorners: [],

  addCorner: (connectorId) => {
    const state = get();
    // Don't add duplicates
    if (state.selectedCorners.includes(connectorId)) return;
    if (state.selectedCorners.length >= 4) return;
    set({ selectedCorners: [...state.selectedCorners, connectorId] });
  },

  reset: () => set({ selectedCorners: [] }),

  isComplete: () => get().selectedCorners.length === 4,
}));
