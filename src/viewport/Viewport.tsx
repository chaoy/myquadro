import { Canvas } from '@react-three/fiber';
import { OrbitControls, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { useModelStore } from '../store/modelStore';
import { ConnectorMesh } from './ConnectorMesh';
import { TubeMesh } from './TubeMesh';
import { PanelMesh } from './PanelMesh';
import { Grid3D } from './Grid3D';
import { BuildPlanes } from './BuildPlanes';
import { AxisLabels } from './AxisLabels';

function Scene() {
  const connectors = useModelStore((s) => s.model.connectors);
  const tubes = useModelStore((s) => s.model.tubes);
  const panels = useModelStore((s) => s.model.panels);
  const setSelectedId = useModelStore((s) => s.setSelectedId);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-3, 8, -5]} intensity={0.3} />

      {/* Controls */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.1}
        minDistance={1}
        maxDistance={30}
      />

      {/* Axis gizmo in corner */}
      <GizmoHelper alignment="bottom-left" margin={[60, 60]}>
        <GizmoViewport labelColor="white" axisHeadScale={0.8} />
      </GizmoHelper>

      {/* Grid and interaction planes */}
      <Grid3D />
      <BuildPlanes />
      <AxisLabels />

      {/* Render all connectors */}
      {Object.values(connectors).map((connector) => (
        <ConnectorMesh key={connector.id} connector={connector} />
      ))}

      {/* Render all tubes */}
      {Object.values(tubes).map((tube) => (
        <TubeMesh key={tube.id} tube={tube} />
      ))}

      {/* Render all panels */}
      {Object.values(panels).map((panel) => (
        <PanelMesh key={panel.id} panel={panel} />
      ))}

      {/* Click on empty space to deselect */}
      <mesh
        visible={false}
        position={[0, -0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={() => setSelectedId(null)}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial />
      </mesh>
    </>
  );
}

export function Viewport() {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{
          position: [5, 5, 5],
          fov: 50,
          near: 0.1,
          far: 100,
        }}
        gl={{ preserveDrawingBuffer: true }}
        style={{ background: '#1a1a2e' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
