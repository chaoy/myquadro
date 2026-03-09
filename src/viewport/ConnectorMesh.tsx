import { useCallback, useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Connector } from '../model/types';
import { useModelStore } from '../store/modelStore';
import { usePanelToolStore } from '../store/panelToolStore';
import { CONNECTOR_RADIUS } from '../model/parts';

interface ConnectorMeshProps {
  connector: Connector;
}

export function ConnectorMesh({ connector }: ConnectorMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const selectedId = useModelStore((s) => s.selectedId);
  const setSelectedId = useModelStore((s) => s.setSelectedId);
  const removeConnector = useModelStore((s) => s.removeConnector);
  const addPanel = useModelStore((s) => s.addPanel);
  const connectors = useModelStore((s) => s.model.connectors);
  const toolMode = useModelStore((s) => s.toolMode);

  const panelCorners = usePanelToolStore((s) => s.selectedCorners);
  const addCorner = usePanelToolStore((s) => s.addCorner);
  const resetPanel = usePanelToolStore((s) => s.reset);

  const isSelected = selectedId === connector.id;
  const isPanelCorner = panelCorners.includes(connector.id);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (toolMode === 'eraser') {
        removeConnector(connector.id);
      } else if (toolMode === 'select') {
        setSelectedId(isSelected ? null : connector.id);
      } else if (toolMode === 'panel') {
        addCorner(connector.id);
        const newCorners = [...panelCorners, connector.id];
        if (newCorners.length === 4) {
          const positions = newCorners.map((id) => connectors[id]?.position).filter(Boolean);
          if (positions.length === 4) {
            const allSameX = positions.every((p) => p!.x === positions[0]!.x);
            const allSameY = positions.every((p) => p!.y === positions[0]!.y);
            const allSameZ = positions.every((p) => p!.z === positions[0]!.z);
            let plane: 'xy' | 'xz' | 'yz' = 'xz';
            if (allSameZ) plane = 'xy';
            else if (allSameY) plane = 'xz';
            else if (allSameX) plane = 'yz';
            addPanel(newCorners as [string, string, string, string], plane);
          }
          resetPanel();
        }
      }
    },
    [toolMode, connector.id, isSelected, removeConnector, setSelectedId, addCorner, panelCorners, connectors, addPanel, resetPanel]
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    },
    []
  );

  const handlePointerOut = useCallback(() => {
    document.body.style.cursor = 'default';
  }, []);

  const { x, y, z } = connector.position;

  let color = '#2196F3';
  if (isSelected) color = '#FF9800';
  if (isPanelCorner) color = '#E91E63';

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
