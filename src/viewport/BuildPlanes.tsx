import { useCallback, useMemo, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useModelStore } from '../store/modelStore';
import { snapToGrid, posKey } from '../utils/geometry';
import { CONNECTOR_RADIUS } from '../model/parts';

const GRID_SIZE = 10;

/**
 * Provides invisible click planes at each Y level where connectors exist,
 * plus the ground plane (y=0), so users can place connectors above ground level.
 */
export function BuildPlanes() {
  const connectors = useModelStore((s) => s.model.connectors);
  const addConnector = useModelStore((s) => s.addConnector);
  const toolMode = useModelStore((s) => s.toolMode);
  const positionIndex = useModelStore((s) => s.positionIndex);
  const [ghostPos, setGhostPos] = useState<THREE.Vector3 | null>(null);

  // Collect unique Y levels where we have connectors, plus neighbors
  const yLevels = useMemo(() => {
    const levels = new Set<number>();
    levels.add(0); // Always have ground plane
    Object.values(connectors).forEach((c) => {
      levels.add(c.position.y);
      levels.add(c.position.y + 1); // Allow building one level up
    });
    return Array.from(levels).sort((a, b) => a - b);
  }, [connectors]);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>, yLevel: number) => {
      if (toolMode !== 'connector') return;
      e.stopPropagation();
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: yLevel, z: point.z });
      if (
        Math.abs(gridPos.x) > GRID_SIZE / 2 ||
        Math.abs(gridPos.z) > GRID_SIZE / 2
      ) {
        return;
      }
      addConnector(gridPos);
    },
    [addConnector, toolMode]
  );

  const handlePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>, yLevel: number) => {
      if (toolMode !== 'connector') {
        setGhostPos(null);
        return;
      }
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: yLevel, z: point.z });
      if (
        Math.abs(gridPos.x) > GRID_SIZE / 2 ||
        Math.abs(gridPos.z) > GRID_SIZE / 2 ||
        positionIndex[posKey(gridPos)]
      ) {
        setGhostPos(null);
        return;
      }
      setGhostPos(new THREE.Vector3(gridPos.x, gridPos.y, gridPos.z));
    },
    [toolMode, positionIndex]
  );

  const handlePointerOut = useCallback(() => {
    setGhostPos(null);
  }, []);

  return (
    <>
      {yLevels.map((y) => (
        <mesh
          key={`plane-${y}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, y, 0]}
          onClick={(e) => handleClick(e, y)}
          onPointerMove={(e) => handlePointerMove(e, y)}
          onPointerOut={handlePointerOut}
          visible={false}
        >
          <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
          <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Ghost preview sphere */}
      {ghostPos && (
        <mesh position={ghostPos}>
          <sphereGeometry args={[CONNECTOR_RADIUS, 16, 16]} />
          <meshStandardMaterial color="#2196F3" transparent opacity={0.4} />
        </mesh>
      )}
    </>
  );
}
