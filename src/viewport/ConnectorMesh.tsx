import { useCallback, useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Connector } from '../model/types';
import { useModelStore } from '../store/modelStore';
import { CONNECTOR_RADIUS } from '../model/parts';

interface ConnectorMeshProps {
  connector: Connector;
}

const COLORS: Record<string, string> = {
  default: '#2196F3',
  selected: '#FF9800',
  hover: '#64B5F6',
};

export function ConnectorMesh({ connector }: ConnectorMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const selectedId = useModelStore((s) => s.selectedId);
  const setSelectedId = useModelStore((s) => s.setSelectedId);
  const removeConnector = useModelStore((s) => s.removeConnector);
  const toolMode = useModelStore((s) => s.toolMode);

  const isSelected = selectedId === connector.id;

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (toolMode === 'eraser') {
        removeConnector(connector.id);
      } else if (toolMode === 'select') {
        setSelectedId(isSelected ? null : connector.id);
      }
    },
    [toolMode, connector.id, isSelected, removeConnector, setSelectedId]
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (meshRef.current) {
        document.body.style.cursor = toolMode === 'eraser' ? 'pointer' : 'pointer';
      }
    },
    [toolMode]
  );

  const handlePointerOut = useCallback(() => {
    document.body.style.cursor = 'default';
  }, []);

  const { x, y, z } = connector.position;
  const color = isSelected ? COLORS.selected : COLORS.default;

  return (
    <mesh
      ref={meshRef}
      position={[x, y, z]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <sphereGeometry args={[CONNECTOR_RADIUS, 16, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
