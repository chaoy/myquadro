import { useState, useCallback } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useModelStore } from '../store/modelStore';
import { snapToGrid, posKey } from '../utils/geometry';
import { CONNECTOR_RADIUS } from '../model/parts';

const GRID_SIZE = 10;

/** Shows a ghost preview of where a connector would be placed */
export function GhostPreview() {
  const [ghostPos, setGhostPos] = useState<THREE.Vector3 | null>(null);
  const toolMode = useModelStore((s) => s.toolMode);
  const positionIndex = useModelStore((s) => s.positionIndex);

  const handlePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (toolMode !== 'connector') {
        setGhostPos(null);
        return;
      }
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: 0, z: point.z });

      if (
        Math.abs(gridPos.x) > GRID_SIZE / 2 ||
        Math.abs(gridPos.z) > GRID_SIZE / 2
      ) {
        setGhostPos(null);
        return;
      }

      // Don't show ghost if connector already exists there
      if (positionIndex[posKey(gridPos)]) {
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
      {/* Invisible plane for hover detection */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        visible={false}
      >
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Ghost sphere */}
      {ghostPos && (
        <mesh position={ghostPos}>
          <sphereGeometry args={[CONNECTOR_RADIUS, 16, 16]} />
          <meshStandardMaterial color="#2196F3" transparent opacity={0.4} />
        </mesh>
      )}
    </>
  );
}
