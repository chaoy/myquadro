/**
 * Core data types for the Quadro 3D modeling system.
 *
 * The model is graph-based:
 * - Connectors are nodes at discrete 3D grid positions
 * - Tubes are edges connecting adjacent connectors
 * - Panels are faces spanning rectangular areas between 4 coplanar connectors
 */

/** 3D position on the integer grid. Each unit = one standard tube length (35cm) */
export interface GridPosition {
  x: number;
  y: number;
  z: number;
}

/** Connector types based on how many directions they support */
export type ConnectorType =
  | '1-way'
  | '2-way'
  | '3-way'
  | '4-way'
  | '5-way'
  | '6-way';

/** A connector (node) in the model */
export interface Connector {
  id: string;
  position: GridPosition;
  /** The connector type is determined by how many tubes attach to it */
  type: ConnectorType;
}

/** Standard tube lengths available */
export type TubeLength = 'standard' | 'short' | 'long';

/** A tube (edge) connecting two connectors */
export interface Tube {
  id: string;
  startConnectorId: string;
  endConnectorId: string;
  length: TubeLength;
}

/** A panel (face) spanning a rectangular area */
export interface Panel {
  id: string;
  /** IDs of the 4 corner connectors, in order */
  cornerConnectorIds: [string, string, string, string];
  /** Which plane the panel lies in */
  plane: 'xy' | 'xz' | 'yz';
}

/** The complete Quadro model */
export interface QuadroModel {
  name: string;
  connectors: Record<string, Connector>;
  tubes: Record<string, Tube>;
  panels: Record<string, Panel>;
  metadata: {
    createdAt: string;
    modifiedAt: string;
    version: string;
  };
}

/** Tool modes for the editor */
export type ToolMode = 'select' | 'connector' | 'tube' | 'panel' | 'eraser';

/** Axis direction for tube placement */
export type Axis = 'x' | 'y' | 'z';
