import { useMemo, useCallback, useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Panel } from '../model/types';
import { useModelStore } from '../store/modelStore';

interface PanelMeshProps {
  panel: Panel;
}

const COLORS = {
  default: '#FFC107',
  selected: '#FF5722',
};

export function PanelMesh({ panel }: PanelMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const connectors = useModelStore((s) => s.model.connectors);
  const selectedId = useModelStore((s) => s.selectedId);
  const setSelectedId = useModelStore((s) => s.setSelectedId);
  const removePanel = useModelStore((s) => s.removePanel);
  const toolMode = useModelStore((s) => s.toolMode);

  const geometry = useMemo(() => {
    const corners = panel.cornerConnectorIds.map((id) => connectors[id]);
    if (corners.some((c) => !c)) return null;

    const positions = corners.map(
      (c) => new THREE.Vector3(c!.position.x, c!.position.y, c!.position.z)
    );

    const geo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      ...positions[0].toArray(),
      ...positions[1].toArray(),
      ...positions[2].toArray(),
      ...positions[2].toArray(),
      ...positions[3].toArray(),
      ...positions[0].toArray(),
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, [panel, connectors]);

  const isSelected = selectedId === panel.id;

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (toolMode === 'eraser') {
        removePanel(panel.id);
      } else if (toolMode === 'select') {
        setSelectedId(isSelected ? null : panel.id);
      }
    },
    [toolMode, panel.id, isSelected, removePanel, setSelectedId]
  );

  if (!geometry) return null;

  const color = isSelected ? COLORS.selected : COLORS.default;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      onClick={handleClick}
    >
      <meshStandardMaterial
        color={color}
        transparent
        opacity={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
