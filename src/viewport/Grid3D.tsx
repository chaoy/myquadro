import { useRef, useMemo, useCallback } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useModelStore } from '../store/modelStore';
import { snapToGrid } from '../utils/geometry';

const GRID_SIZE = 10;
const GRID_COLOR = '#444444';
const GRID_HIGHLIGHT = '#666666';

/** Interactive ground grid for placing connectors */
export function Grid3D() {
  const meshRef = useRef<THREE.Mesh>(null);
  const addConnector = useModelStore((s) => s.addConnector);
  const toolMode = useModelStore((s) => s.toolMode);

  const gridHelper = useMemo(() => {
    const grid = new THREE.GridHelper(GRID_SIZE, GRID_SIZE, GRID_HIGHLIGHT, GRID_COLOR);
    grid.position.y = 0;
    return grid;
  }, []);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (toolMode !== 'connector') return;
      e.stopPropagation();
      const point = e.point;
      const gridPos = snapToGrid({ x: point.x, y: 0, z: point.z });
      // Clamp to grid bounds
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

  return (
    <>
      <primitive object={gridHelper} />
      {/* Invisible plane for click detection */}
      <mesh
        ref={meshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onClick={handleClick}
        visible={false}
      >
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshBasicMaterial transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
