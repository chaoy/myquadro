/**
 * Quadro parts catalog with real-world dimensions.
 *
 * All measurements in centimeters (cm).
 * The grid unit corresponds to 1 standard tube length = 35cm.
 */

/** Tube specifications */
export const TUBE_SPECS = {
  standard: {
    lengthCm: 35,
    gridUnits: 1,
    diameterCm: 2.5,
    label: 'Standard Tube (35cm)',
  },
  short: {
    lengthCm: 17.5,
    gridUnits: 0.5,
    diameterCm: 2.5,
    label: 'Short Tube (17.5cm)',
  },
  long: {
    lengthCm: 70,
    gridUnits: 2,
    diameterCm: 2.5,
    label: 'Long Tube (70cm)',
  },
} as const;

/** Connector specifications */
export const CONNECTOR_SPECS = {
  '1-way': { maxConnections: 1, label: '1-Way Connector' },
  '2-way': { maxConnections: 2, label: '2-Way Connector' },
  '3-way': { maxConnections: 3, label: '3-Way Connector' },
  '4-way': { maxConnections: 4, label: '4-Way Connector' },
  '5-way': { maxConnections: 5, label: '5-Way Connector' },
  '6-way': { maxConnections: 6, label: '6-Way Connector' },
} as const;

/** Connector visual size (diameter of the ball joint) in cm */
export const CONNECTOR_DIAMETER_CM = 5;

/** Panel specifications */
export const PANEL_SPECS = {
  standard: {
    label: 'Standard Panel',
    /** Panel fits between 4 connectors 1 grid unit apart */
    gridSize: 1,
  },
} as const;

/** Scale factor: 3D scene units per grid unit */
export const GRID_UNIT = 1.0;

/** How big a connector appears in 3D scene units */
export const CONNECTOR_RADIUS = 0.12;

/** How thick a tube appears in 3D scene units */
export const TUBE_RADIUS = 0.06;
