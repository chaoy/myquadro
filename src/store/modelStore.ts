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

interface ModelState {
  model: QuadroModel;
  toolMode: ToolMode;
  selectedId: string | null;
  /** Map from posKey -> connectorId for fast lookup */
  positionIndex: Record<string, string>;

  // Actions
  setToolMode: (mode: ToolMode) => void;
  setSelectedId: (id: string | null) => void;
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
  getPartsCounts: () => { connectors: Record<string, number>; tubes: number; panels: number };
}

export const useModelStore = create<ModelState>((set, get) => ({
  model: createEmptyModel(),
  toolMode: 'connector',
  selectedId: null,
  positionIndex: {},

  setToolMode: (mode) => set({ toolMode: mode, selectedId: null }),
  setSelectedId: (id) => set({ selectedId: id }),

  addConnector: (position) => {
    const state = get();
    const key = posKey(position);

    // Don't add if one already exists at this position
    if (state.positionIndex[key]) return null;

    const id = uuidv4();
    const connector: Connector = {
      id,
      position,
      type: '1-way',
    };

    set((s) => ({
      model: {
        ...s.model,
        connectors: { ...s.model.connectors, [id]: connector },
        metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
      },
      positionIndex: { ...s.positionIndex, [key]: id },
    }));

    // Auto-connect to adjacent connectors
    const currentState = get();
    Object.values(currentState.model.connectors).forEach((other) => {
      if (other.id === id) return;
      if (areAdjacent(position, other.position)) {
        get().addTube(id, other.id);
      }
    });

    get().updateConnectorTypes();
    return id;
  },

  removeConnector: (id) => {
    const state = get();
    const connector = state.model.connectors[id];
    if (!connector) return;

    // Remove all connected tubes first
    const connectedTubes = state.getConnectedTubes(id);
    for (const tube of connectedTubes) {
      get().removeTube(tube.id);
    }

    // Remove panels that reference this connector
    const panelsToRemove = Object.values(get().model.panels).filter((p) =>
      p.cornerConnectorIds.includes(id)
    );
    for (const p of panelsToRemove) {
      get().removePanel(p.id);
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
    get().updateConnectorTypes();
  },

  addTube: (startId, endId) => {
    const state = get();
    const start = state.model.connectors[startId];
    const end = state.model.connectors[endId];
    if (!start || !end) return null;
    if (!areAdjacent(start.position, end.position)) return null;

    // Check if tube already exists
    const existing = Object.values(state.model.tubes).find(
      (t) =>
        (t.startConnectorId === startId && t.endConnectorId === endId) ||
        (t.startConnectorId === endId && t.endConnectorId === startId)
    );
    if (existing) return null;

    const id = uuidv4();
    const tube: Tube = {
      id,
      startConnectorId: startId,
      endConnectorId: endId,
      length: 'standard',
    };

    set((s) => ({
      model: {
        ...s.model,
        tubes: { ...s.model.tubes, [id]: tube },
        metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
      },
    }));

    return id;
  },

  removeTube: (id) => {
    set((s) => {
      const { [id]: _, ...restTubes } = s.model.tubes;
      return {
        model: {
          ...s.model,
          tubes: restTubes,
          metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
        },
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    });
    get().updateConnectorTypes();
  },

  addPanel: (cornerIds, plane) => {
    const state = get();
    if (!cornerIds.every((cid) => state.model.connectors[cid])) return null;

    const id = uuidv4();
    const panel: Panel = {
      id,
      cornerConnectorIds: cornerIds,
      plane,
    };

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
    set((s) => {
      const { [id]: _, ...restPanels } = s.model.panels;
      return {
        model: {
          ...s.model,
          panels: restPanels,
          metadata: { ...s.model.metadata, modifiedAt: new Date().toISOString() },
        },
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    });
  },

  getConnectorAt: (pos) => {
    const state = get();
    const id = state.positionIndex[posKey(pos)];
    return id ? state.model.connectors[id] : undefined;
  },

  getConnectedTubes: (connectorId) => {
    const state = get();
    return Object.values(state.model.tubes).filter(
      (t) => t.startConnectorId === connectorId || t.endConnectorId === connectorId
    );
  },

  loadModel: (model) => {
    const positionIndex: Record<string, string> = {};
    Object.values(model.connectors).forEach((c) => {
      positionIndex[posKey(c.position)] = c.id;
    });
    set({ model, positionIndex, selectedId: null });
  },

  newModel: () => {
    set({
      model: createEmptyModel(),
      positionIndex: {},
      selectedId: null,
      toolMode: 'connector',
    });
  },

  updateConnectorTypes: () => {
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
  },

  getPartsCounts: () => {
    const state = get();
    const connectors: Record<string, number> = {};
    Object.values(state.model.connectors).forEach((c) => {
      connectors[c.type] = (connectors[c.type] || 0) + 1;
    });
    return {
      connectors,
      tubes: Object.keys(state.model.tubes).length,
      panels: Object.keys(state.model.panels).length,
    };
  },
}));
