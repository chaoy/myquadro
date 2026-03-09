import { useModelStore } from '../store/modelStore';
import { usePanelToolStore } from '../store/panelToolStore';

export function StatusBar() {
  const toolMode = useModelStore((s) => s.toolMode);
  const selectedId = useModelStore((s) => s.selectedId);
  const connectors = useModelStore((s) => s.model.connectors);
  const tubes = useModelStore((s) => s.model.tubes);
  const activeYLevel = useModelStore((s) => s.activeYLevel);
  const panelCorners = usePanelToolStore((s) => s.selectedCorners);

  const selectedConnector = selectedId ? connectors[selectedId] : null;
  const selectedTube = selectedId ? tubes[selectedId] : null;

  let statusText = '';
  if (toolMode === 'connector') {
    statusText = `Click on grid (Y=${activeYLevel}) to place a connector. Adjacent connectors auto-connect with tubes.`;
  } else if (toolMode === 'eraser') {
    statusText = 'Click on a connector or tube to remove it.';
  } else if (toolMode === 'panel') {
    statusText = `Click 4 coplanar connectors to create a panel. Selected: ${panelCorners.length}/4`;
  } else if (toolMode === 'select') {
    if (selectedConnector) {
      const pos = selectedConnector.position;
      statusText = `Selected: ${selectedConnector.type} connector at (${pos.x}, ${pos.y}, ${pos.z})`;
    } else if (selectedTube) {
      statusText = `Selected: tube (${selectedTube.length})`;
    } else {
      statusText = 'Click on a part to select it.';
    }
  }

  return (
    <div style={styles.bar}>
      <span style={styles.mode}>{toolMode.toUpperCase()}</span>
      <span style={styles.text}>{statusText}</span>
      <span style={styles.shortcuts}>V: Select | C: Connector | P: Panel | E: Eraser | Ctrl+Z: Undo</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  bar: {
    position: 'absolute',
    bottom: 0,
    left: 160,
    right: 220,
    height: 32,
    background: '#0d1b2a',
    color: '#aaa',
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px',
    gap: 12,
    fontFamily: 'system-ui, sans-serif',
    fontSize: 12,
    zIndex: 10,
  },
  mode: {
    background: '#1a6fc4',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: 3,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  text: {
    flex: 1,
  },
  shortcuts: {
    color: '#666',
    fontSize: 11,
  },
};
