import { useModelStore } from '../store/modelStore';
import { downloadModel, loadModelFromFile } from '../model/serialization';
import type { ToolMode } from '../model/types';

const tools: { mode: ToolMode; label: string; icon: string; shortcut: string }[] = [
  { mode: 'select', label: 'Select', icon: '⊙', shortcut: 'V' },
  { mode: 'connector', label: 'Connector', icon: '●', shortcut: 'C' },
  { mode: 'eraser', label: 'Eraser', icon: '✕', shortcut: 'E' },
];

export function Toolbar() {
  const toolMode = useModelStore((s) => s.toolMode);
  const setToolMode = useModelStore((s) => s.setToolMode);
  const model = useModelStore((s) => s.model);
  const loadModel = useModelStore((s) => s.loadModel);
  const newModel = useModelStore((s) => s.newModel);

  const handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toUpperCase();
    const tool = tools.find((t) => t.shortcut === key);
    if (tool) {
      setToolMode(tool.mode);
    }
  };

  // Register keyboard shortcuts
  if (typeof window !== 'undefined') {
    window.onkeydown = handleKeyDown;
  }

  const handleSave = () => downloadModel(model);

  const handleLoad = async () => {
    try {
      const loaded = await loadModelFromFile();
      loadModel(loaded);
    } catch {
      // User cancelled or invalid file
    }
  };

  return (
    <div style={styles.toolbar}>
      <div style={styles.title}>MyQuadro</div>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>Tools</div>
        {tools.map((tool) => (
          <button
            key={tool.mode}
            onClick={() => setToolMode(tool.mode)}
            style={{
              ...styles.toolButton,
              ...(toolMode === tool.mode ? styles.activeButton : {}),
            }}
            title={`${tool.label} (${tool.shortcut})`}
          >
            <span style={styles.icon}>{tool.icon}</span>
            <span>{tool.label}</span>
          </button>
        ))}
      </div>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>File</div>
        <button onClick={newModel} style={styles.toolButton}>
          New
        </button>
        <button onClick={handleSave} style={styles.toolButton}>
          Save
        </button>
        <button onClick={handleLoad} style={styles.toolButton}>
          Load
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  toolbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 160,
    height: '100%',
    background: '#16213e',
    color: '#e0e0e0',
    display: 'flex',
    flexDirection: 'column',
    padding: '12px 8px',
    gap: 8,
    zIndex: 10,
    fontFamily: 'system-ui, sans-serif',
    fontSize: 13,
    boxShadow: '2px 0 8px rgba(0,0,0,0.3)',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4FC3F7',
    padding: '8px 4px 12px',
    borderBottom: '1px solid #2a3a5e',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  sectionLabel: {
    fontSize: 10,
    textTransform: 'uppercase' as const,
    color: '#888',
    padding: '8px 4px 2px',
    letterSpacing: 1,
  },
  toolButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 10px',
    border: 'none',
    borderRadius: 4,
    background: 'transparent',
    color: '#e0e0e0',
    cursor: 'pointer',
    fontSize: 13,
    textAlign: 'left' as const,
  },
  activeButton: {
    background: '#1a6fc4',
    color: '#fff',
  },
  icon: {
    fontSize: 16,
    width: 20,
    textAlign: 'center' as const,
  },
};
