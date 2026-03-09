import { useCallback, useState } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useModelStore } from '../store/modelStore';
import { snapToGrid, posKey } from '../utils/geometry';
import { CONNECTOR_RADIUS } from '../model/parts';

const GRID_SIZE = 10;

/**
 * Provides an interactive build plane at the active Y-level.
 * Shows a semi-transparent grid at the active level and ghost preview for connector placement.
 */
export function BuildPlanes() {
  const addConnector = useModelStore((s) => s.addConnector);
  const toolMode = useModelStore((s) => s.toolMode);
  const positionIndex = useModelStore((s) => s.positionIndex);
  const activeYLevel = useModelStore((s) => s.activeYLevel);
  const [ghostPos, setGhostPos] = useState<THREE.Vector3 | null>(null);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (toolMode !== 'connector') return;
      e.stopPropagation();
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: activeYLevel, z: point.z });
      if (
        Math.abs(gridPos.x) > GRID_SIZE / 2 ||
        Math.abs(gridPos.z) > GRID_SIZE / 2
      ) {
        return;
      }
      addConnector(gridPos);
    },
    [addConnector, toolMode, activeYLevel]
  );

  const handlePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (toolMode !== 'connector') {
        setGhostPos(null);
        return;
      }
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: activeYLevel, z: point.z });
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
    [toolMode, positionIndex, activeYLevel]
  );

  const handlePointerOut = useCallback(() => {
    setGhostPos(null);
  }, []);

  return (
    <>
      {/* Active build plane - visible when above ground */}
      {activeYLevel > 0 && (
        <gridHelper
          args={[GRID_SIZE, GRID_SIZE, '#334466', '#223344']}
          position={[0, activeYLevel, 0]}
        />
      )}

      {/* Invisible click plane at active Y level */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, activeYLevel, 0]}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        visible={false}
      >
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Ghost preview sphere */}
      {ghostPos && (
        <mesh position={ghostPos}>
          <sphereGeometry args={[CONNECTOR_RADIUS, 16, 16]} />
          <meshStandardMaterial color="#2196F3" transparent opacity={0.4} />
        </mesh>
      )}

      {/* Y-level indicator line */}
      {activeYLevel > 0 && (
        <mesh position={[-(GRID_SIZE / 2) - 0.3, activeYLevel / 2, -(GRID_SIZE / 2) - 0.3]}>
          <boxGeometry args={[0.05, activeYLevel, 0.05]} />
          <meshStandardMaterial color="#4FC3F7" transparent opacity={0.6} />
        </mesh>
      )}
    </>
  );
}
