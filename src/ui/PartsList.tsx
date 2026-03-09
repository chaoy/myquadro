import { useModelStore } from '../store/modelStore';
import { CONNECTOR_SPECS } from '../model/parts';

export function PartsList() {
  const connectors = useModelStore((s) => s.model.connectors);
  const tubes = useModelStore((s) => s.model.tubes);
  const panels = useModelStore((s) => s.model.panels);

  const connectorCounts: Record<string, number> = {};
  Object.values(connectors).forEach((c) => {
    connectorCounts[c.type] = (connectorCounts[c.type] || 0) + 1;
  });

  const tubeCount = Object.keys(tubes).length;
  const panelCount = Object.keys(panels).length;
  const totalParts =
    Object.values(connectorCounts).reduce((a, b) => a + b, 0) + tubeCount + panelCount;

  if (totalParts === 0) {
    return (
      <div style={styles.panel}>
        <div style={styles.header}>Parts List</div>
        <div style={styles.empty}>
          Click on the grid to place connectors.
          <br />
          Adjacent connectors auto-connect with tubes.
        </div>
      </div>
    );
  }

  return (
    <div style={styles.panel}>
      <div style={styles.header}>Parts List</div>
      <div style={styles.list}>
        {Object.entries(connectorCounts)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([type, count]) => (
            <div key={type} style={styles.row}>
              <span style={styles.partColor}>
                <span style={{ ...styles.dot, background: '#2196F3' }} />
              </span>
              <span style={styles.name}>
                {CONNECTOR_SPECS[type as keyof typeof CONNECTOR_SPECS]?.label || type}
              </span>
              <span style={styles.count}>{count}</span>
            </div>
          ))}

        {tubeCount > 0 && (
          <div style={styles.row}>
            <span style={styles.partColor}>
              <span style={{ ...styles.dot, background: '#4CAF50' }} />
            </span>
            <span style={styles.name}>Standard Tube (35cm)</span>
            <span style={styles.count}>{tubeCount}</span>
          </div>
        )}

        {panelCount > 0 && (
          <div style={styles.row}>
            <span style={styles.partColor}>
              <span style={{ ...styles.dot, background: '#FFC107' }} />
            </span>
            <span style={styles.name}>Panel</span>
            <span style={styles.count}>{panelCount}</span>
          </div>
        )}

        {panelCount > 0 && (
          <div style={styles.row}>
            <span style={styles.partColor}>
              <span style={{ ...styles.dot, background: '#999' }} />
            </span>
            <span style={styles.name}>Screw</span>
            <span style={styles.count}>{panelCount * 4}</span>
          </div>
        )}

        <div style={styles.total}>
          <span>Total Parts</span>
          <span>{totalParts + (panelCount > 0 ? panelCount * 4 : 0)}</span>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 220,
    background: '#16213e',
    color: '#e0e0e0',
    padding: '12px',
    fontFamily: 'system-ui, sans-serif',
    fontSize: 13,
    zIndex: 10,
    boxShadow: '-2px 0 8px rgba(0,0,0,0.3)',
    maxHeight: '100%',
    overflowY: 'auto',
  },
  header: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4FC3F7',
    padding: '4px 0 8px',
    borderBottom: '1px solid #2a3a5e',
    marginBottom: 8,
  },
  empty: {
    color: '#888',
    fontSize: 12,
    lineHeight: 1.6,
    padding: '8px 0',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '4px 0',
  },
  partColor: {
    width: 16,
    display: 'flex',
    justifyContent: 'center',
  },
  dot: {
    display: 'inline-block',
    width: 10,
    height: 10,
    borderRadius: '50%',
  },
  name: {
    flex: 1,
  },
  count: {
    fontWeight: 'bold',
    color: '#fff',
    minWidth: 24,
    textAlign: 'right' as const,
  },
  total: {
    display: 'flex',
    justifyContent: 'space-between',
    fontWeight: 'bold',
    borderTop: '1px solid #2a3a5e',
    padding: '8px 0 4px',
    marginTop: 4,
    color: '#4FC3F7',
  },
};
