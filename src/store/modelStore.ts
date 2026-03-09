import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  QuadroModel,
  Connector,
  Tube,
  Panel,
  GridPosition,
  ToolMode,
} from '../model/types';
import { createEmptyModel } from '../model/serialization';
import { posKey, areAdjacent, connectorTypeFromCount } from '../utils/geometry';
import { useUndoStore } from './undoStore';

/** Deeply clone a model for undo snapshots */
function cloneModel(m: QuadroModel): QuadroModel {
  return JSON.parse(JSON.stringify(m));
}

/** Rebuild positionIndex from a model */
function buildPositionIndex(model: QuadroModel): Record<string, string> {
  const idx: Record<string, string> = {};
  Object.values(model.connectors).forEach((c) => {
    idx[posKey(c.position)] = c.id;
  });
  return idx;
}

interface ModelState {
  model: QuadroModel;
  toolMode: ToolMode;
  selectedId: string | null;
  /** Active Y-level for building */
  activeYLevel: number;
  /** Map from posKey -> connectorId for fast lookup */
  positionIndex: Record<string, string>;

  // Actions
  setToolMode: (mode: ToolMode) => void;
  setSelectedId: (id: string | null) => void;
  setActiveYLevel: (y: number) => void;
  addConnector: (position: GridPosition) => string | null;
  removeConnector: (id: string) => void;
  addTube: (startId: string, endId: string) => string | null;
  removeTube: (id: string) => void;
  addPanel: (cornerIds: [string, string, string, string], plane: 'xy' | 'xz' | 'yz') => string | null;
  removePanel: (id: string) => void;
  getConnectorAt: (pos: GridPosition) => Connector | undefined;
  getConnectedTubes: (connectorId: string) => Tube[];
  loadModel: (model: QuadroModel) => void;
  newModel: () => void;
  updateConnectorTypes: () => void;
  getPartsCounts: () => { connectors: Record<string, number>; tubes: number; panels: number; screws: number };
  undo: () => void;
  redo: () => void;
}

export const useModelStore = create<ModelState>((set, get) => {
  // Internal helpers that don't push undo snapshots
  function addTubeInternal(startId: string, endId: string): string | null {
    const state = get();
    const start = state.model.connectors[startId];
    const end = state.model.connectors[endId];
    if (!start || !end) return null;
    if (!areAdjacent(start.position, end.position)) return null;

    const existing = Object.values(state.model.tubes).find(
      (t) =>
        (t.startConnectorId === startId && t.endConnectorId === endId) ||
        (t.startConnectorId === endId && t.endConnectorId === startId)
    );
    if (existing) return null;

    const id = uuidv4();
    const tube: Tube = { id, startConnectorId: startId, endConnectorId: endId, length: 'standard' };

    set((s) => ({
      model: {
        ...s.model,
        tubes: { ...s.model.tubes, [id]: tube },
        metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
      },
    }));
    return id;
  }

  function removeTubeInternal(id: string) {
    set((s) => {
      const { [id]: _, ...restTubes } = s.model.tubes;
      return {
        model: { ...s.model, tubes: restTubes, metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() } },
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    });
  }

  function removePanelInternal(id: string) {
    set((s) => {
      const { [id]: _, ...restPanels } = s.model.panels;
      return {
        model: { ...s.model, panels: restPanels, metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() } },
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    });
  }

  function updateConnectorTypesInternal() {
    set((s) => {
      const connectors = { ...s.model.connectors };
      let changed = false;
      for (const c of Object.values(connectors)) {
        const tubeCount = Object.values(s.model.tubes).filter(
          (t) => t.startConnectorId === c.id || t.endConnectorId === c.id
        ).length;
        const newType = connectorTypeFromCount(Math.max(1, tubeCount));
        if (c.type !== newType) {
          connectors[c.id] = { ...c, type: newType };
          changed = true;
        }
      }
      if (!changed) return s;
      return { model: { ...s.model, connectors } };
    });
  }

  return {
    model: createEmptyModel(),
    toolMode: 'connector',
    selectedId: null,
    activeYLevel: 0,
    positionIndex: {},

    setToolMode: (mode) => set({ toolMode: mode, selectedId: null }),
    setSelectedId: (id) => set({ selectedId: id }),
    setActiveYLevel: (y) => set({ activeYLevel: y }),

    addConnector: (position) => {
      const state = get();
      const key = posKey(position);
      if (state.positionIndex[key]) return null;

      useUndoStore.getState().pushSnapshot(cloneModel(state.model));

      const id = uuidv4();
      const connector: Connector = { id, position, type: '1-way' };

      set((s) => ({
        model: {
          ...s.model,
          connectors: { ...s.model.connectors, [id]: connector },
          metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
        },
        positionIndex: { ...s.positionIndex, [key]: id },
      }));

      // Auto-connect to adjacent connectors
      Object.values(get().model.connectors).forEach((other) => {
        if (other.id === id) return;
        if (areAdjacent(position, other.position)) {
          addTubeInternal(id, other.id);
        }
      });

      updateConnectorTypesInternal();
      return id;
    },

    removeConnector: (id) => {
      const state = get();
      const connector = state.model.connectors[id];
      if (!connector) return;

      useUndoStore.getState().pushSnapshot(cloneModel(state.model));

      const connectedTubes = state.getConnectedTubes(id);
      for (const tube of connectedTubes) {
        removeTubeInternal(tube.id);
      }

      const panelsToRemove = Object.values(get().model.panels).filter((p) =>
        p.cornerConnectorIds.includes(id)
      );
      for (const p of panelsToRemove) {
        removePanelInternal(p.id);
      }

      const key = posKey(connector.position);
      set((s) => {
        const { [id]: _, ...restConnectors } = s.model.connectors;
        const { [key]: __, ...restIndex } = s.positionIndex;
        return {
          model: {
            ...s.model,
            connectors: restConnectors,
            metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
          },
          positionIndex: restIndex,
          selectedId: s.selectedId === id ? null : s.selectedId,
        };
      });
      updateConnectorTypesInternal();
    },

    addTube: (startId, endId) => {
      useUndoStore.getState().pushSnapshot(cloneModel(get().model));
      const result = addTubeInternal(startId, endId);
      if (result) updateConnectorTypesInternal();
      return result;
    },

    removeTube: (id) => {
      useUndoStore.getState().pushSnapshot(cloneModel(get().model));
      removeTubeInternal(id);
      updateConnectorTypesInternal();
    },

    addPanel: (cornerIds, plane) => {
      const state = get();
      if (!cornerIds.every((cid) => state.model.connectors[cid])) return null;

      useUndoStore.getState().pushSnapshot(cloneModel(state.model));

      const id = uuidv4();
      const panel: Panel = { id, cornerConnectorIds: cornerIds, plane };

      set((s) => ({
        model: {
          ...s.model,
          panels: { ...s.model.panels, [id]: panel },
          metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
        },
      }));

      return id;
    },

    removePanel: (id) => {
      useUndoStore.getState().pushSnapshot(cloneModel(get().model));
      removePanelInternal(id);
    },

    getConnectorAt: (pos) => {
      const id = get().positionIndex[posKey(pos)];
      return id ? get().model.connectors[id] : undefined;
    },

    getConnectedTubes: (connectorId) => {
      return Object.values(get().model.tubes).filter(
        (t) => t.startConnectorId === connectorId || t.endConnectorId === connectorId
      );
    },

    loadModel: (model) => {
      useUndoStore.getState().clear();
      set({ model, positionIndex: buildPositionIndex(model), selectedId: null });
    },

    newModel: () => {
      useUndoStore.getState().clear();
      set({
        model: createEmptyModel(),
        positionIndex: {},
        selectedId: null,
        toolMode: 'connector',
        activeYLevel: 0,
      });
    },

    updateConnectorTypes: updateConnectorTypesInternal,

    getPartsCounts: () => {
      const state = get();
      const connectors: Record<string, number> = {};
      Object.values(state.model.connectors).forEach((c) => {
        connectors[c.type] = (connectors[c.type] || 0) + 1;
      });
      const panelCount = Object.keys(state.model.panels).length;
      return {
        connectors,
        tubes: Object.keys(state.model.tubes).length,
        panels: panelCount,
        screws: panelCount * 4,
      };
    },

    undo: () => {
      const currentModel = get().model;
      const previous = useUndoStore.getState().undo();
      if (!previous) return;
      useUndoStore.setState((s) => ({
        future: [...s.future, cloneModel(currentModel)],
      }));
      set({ model: previous, positionIndex: buildPositionIndex(previous), selectedId: null });
    },

    redo: () => {
      const currentModel = get().model;
      const next = useUndoStore.getState().redo();
      if (!next) return;
      useUndoStore.setState((s) => ({
        past: [...s.past, cloneModel(currentModel)],
      }));
      set({ model: next, positionIndex: buildPositionIndex(next), selectedId: null });
    },
  };
});
