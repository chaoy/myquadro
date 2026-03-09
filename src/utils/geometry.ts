import type { GridPosition, ConnectorType, Axis } from '../model/types';

/** Create a grid position key for use as map key */
export function posKey(pos: GridPosition): string {
  return `${pos.x},${pos.y},${pos.z}`;
}

/** Parse a position key back to GridPosition */
export function parseKey(key: string): GridPosition {
  const [x, y, z] = key.split(',').map(Number);
  return { x, y, z };
}

/** Check if two positions are equal */
export function posEqual(a: GridPosition, b: GridPosition): boolean {
  return a.x === b.x && a.y === b.y && a.z === b.z;
}

/** Check if two positions are adjacent (differ by 1 in exactly one axis) */
export function areAdjacent(a: GridPosition, b: GridPosition): boolean {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  const dz = Math.abs(a.z - b.z);
  const sum = dx + dy + dz;
  return sum === 1 && (dx <= 1 && dy <= 1 && dz <= 1);
}

/** Get the axis along which two adjacent positions differ */
export function getAxis(a: GridPosition, b: GridPosition): Axis | null {
  if (a.x !== b.x && a.y === b.y && a.z === b.z) return 'x';
  if (a.y !== b.y && a.x === b.x && a.z === b.z) return 'y';
  if (a.z !== b.z && a.x === b.x && a.y === b.y) return 'z';
  return null;
}

/** Get all 6 neighbor positions on the grid */
export function getNeighbors(pos: GridPosition): GridPosition[] {
  return [
    { x: pos.x + 1, y: pos.y, z: pos.z },
    { x: pos.x - 1, y: pos.y, z: pos.z },
    { x: pos.x, y: pos.y + 1, z: pos.z },
    { x: pos.x, y: pos.y - 1, z: pos.z },
    { x: pos.x, y: pos.y, z: pos.z + 1 },
    { x: pos.x, y: pos.y, z: pos.z - 1 },
  ];
}

/** Determine the connector type based on the number of connections */
export function connectorTypeFromCount(count: number): ConnectorType {
  const clamped = Math.max(1, Math.min(6, count));
  return `${clamped}-way` as ConnectorType;
}

/** Snap a world-space position to the nearest grid point */
export function snapToGrid(worldPos: { x: number; y: number; z: number }): GridPosition {
  return {
    x: Math.round(worldPos.x),
    y: Math.round(worldPos.y),
    z: Math.round(worldPos.z),
  };
}

/** Get the midpoint between two grid positions (for tube center) */
export function midpoint(a: GridPosition, b: GridPosition): { x: number; y: number; z: number } {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: (a.z + b.z) / 2,
  };
}
