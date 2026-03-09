import { useMemo, useCallback, useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Tube } from '../model/types';
import { useModelStore } from '../store/modelStore';
import { TUBE_RADIUS } from '../model/parts';

interface TubeMeshProps {
  tube: Tube;
}

const COLORS = {
  default: '#4CAF50',
  selected: '#FF9800',
};

export function TubeMesh({ tube }: TubeMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const connectors = useModelStore((s) => s.model.connectors);
  const selectedId = useModelStore((s) => s.selectedId);
  const setSelectedId = useModelStore((s) => s.setSelectedId);
  const removeTube = useModelStore((s) => s.removeTube);
  const toolMode = useModelStore((s) => s.toolMode);

  const start = connectors[tube.startConnectorId];
  const end = connectors[tube.endConnectorId];

  const { position, quaternion, length } = useMemo(() => {
    if (!start || !end) {
      return { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), length: 0 };
    }

    const startVec = new THREE.Vector3(start.position.x, start.position.y, start.position.z);
    const endVec = new THREE.Vector3(end.position.x, end.position.y, end.position.z);

    const mid = startVec.clone().add(endVec).multiplyScalar(0.5);
    const dir = endVec.clone().sub(startVec);
    const len = dir.length();
    dir.normalize();

    // Align cylinder (default Y-axis) to the direction
    const quat = new THREE.Quaternion();
    quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  const isSelected = selectedId === tube.id;

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (toolMode === 'eraser') {
        removeTube(tube.id);
      } else if (toolMode === 'select') {
        setSelectedId(isSelected ? null : tube.id);
      }
    },
    [toolMode, tube.id, isSelected, removeTube, setSelectedId]
  );

  if (!start || !end || length === 0) return null;

  const color = isSelected ? COLORS.selected : COLORS.default;

  return (
    <mesh
      ref={meshRef}
      position={position}
      quaternion={quaternion}
      onClick={handleClick}
    >
      <cylinderGeometry args={[TUBE_RADIUS, TUBE_RADIUS, length, 8]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
