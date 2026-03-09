import * as THREE from 'three';

const AXIS_LENGTH = 5.5;

/** Colored axis lines at the origin to show X/Y/Z directions */
export function AxisLabels() {
  return (
    <group>
      {/* X axis - red */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, 0, 0, AXIS_LENGTH, 0, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ff4444" transparent opacity={0.4} />
      </line>

      {/* Y axis - green */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, 0, 0, 0, AXIS_LENGTH, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#44ff44" transparent opacity={0.4} />
      </line>

      {/* Z axis - blue */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, 0, 0, 0, 0, AXIS_LENGTH])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#4488ff" transparent opacity={0.4} />
      </line>
    </group>
  );
}
