import { useEffect, useMemo } from 'react';
import { useModelStore } from '../store/modelStore';
import { useUndoStore } from '../store/undoStore';
import { downloadModel, loadModelFromFile } from '../model/serialization';
import type { ToolMode } from '../model/types';

const tools: { mode: ToolMode; label: string; icon: string; shortcut: string }[] = [
  { mode: 'select', label: 'Select', icon: '⊙', shortcut: 'V' },
  { mode: 'connector', label: 'Connector', icon: '●', shortcut: 'C' },
  { mode: 'panel', label: 'Panel', icon: '▢', shortcut: 'P' },
  { mode: 'eraser', label: 'Eraser', icon: '✕', shortcut: 'E' },
];

interface ToolbarProps {
  onExport: () => void;
}

export function Toolbar({ onExport }: ToolbarProps) {
  const toolMode = useModelStore((s) => s.toolMode);
  const setToolMode = useModelStore((s) => s.setToolMode);
  const model = useModelStore((s) => s.model);
  const loadModel = useModelStore((s) => s.loadModel);
  const newModel = useModelStore((s) => s.newModel);
  const undo = useModelStore((s) => s.undo);
  const redo = useModelStore((s) => s.redo);
  const activeYLevel = useModelStore((s) => s.activeYLevel);
  const setActiveYLevel = useModelStore((s) => s.setActiveYLevel);
  const connectors = useModelStore((s) => s.model.connectors);
  const canUndo = useUndoStore((s) => s.past.length > 0);
  const canRedo = useUndoStore((s) => s.future.length > 0);

  // Collect available Y levels
  const yLevels = useMemo(() => {
    const levels = new Set<number>();
    levels.add(0);
    Object.values(connectors).forEach((c) => {
      levels.add(c.position.y);
      levels.add(c.position.y + 1);
    });
    return Array.from(levels).sort((a, b) => a - b);
  }, [connectors]);

  // Register keyboard shortcuts properly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle if typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toUpperCase();

      // Undo/Redo
      if ((e.metaKey || e.ctrlKey) && key === 'Z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      // Tool shortcuts
      const tool = tools.find((t) => t.shortcut === key);
      if (tool && !e.metaKey && !e.ctrlKey) {
        setToolMode(tool.mode);
      }

      // Y-level shortcuts: [ and ] to go up/down
      if (key === ']' || e.key === ']') {
        const idx = yLevels.indexOf(activeYLevel);
        if (idx < yLevels.length - 1) {
          setActiveYLevel(yLevels[idx + 1]);
        }
      }
      if (key === '[' || e.key === '[') {
        const idx = yLevels.indexOf(activeYLevel);
        if (idx > 0) {
          setActiveYLevel(yLevels[idx - 1]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setToolMode, undo, redo, activeYLevel, setActiveYLevel, yLevels]);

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
        <div style={styles.sectionLabel}>Build Level</div>
        <div style={styles.levelControl}>
          <button
            style={styles.levelBtn}
            onClick={() => {
              const idx = yLevels.indexOf(activeYLevel);
              if (idx > 0) setActiveYLevel(yLevels[idx - 1]);
            }}
          >
            -
          </button>
          <span style={styles.levelDisplay}>Y = {activeYLevel}</span>
          <button
            style={styles.levelBtn}
            onClick={() => {
              const idx = yLevels.indexOf(activeYLevel);
              if (idx < yLevels.length - 1) setActiveYLevel(yLevels[idx + 1]);
            }}
          >
            +
          </button>
        </div>
        <div style={styles.levelHint}>[ ] to change level</div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionLabel}>Edit</div>
        <div style={styles.editRow}>
          <button
            onClick={undo}
            disabled={!canUndo}
            style={{ ...styles.toolButton, ...(canUndo ? {} : styles.disabledButton) }}
            title="Undo (Ctrl+Z)"
          >
            Undo
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            style={{ ...styles.toolButton, ...(canRedo ? {} : styles.disabledButton) }}
            title="Redo (Ctrl+Shift+Z)"
          >
            Redo
          </button>
        </div>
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
        <button onClick={onExport} style={styles.toolButton}>
          Export Guide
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
    overflowY: 'auto',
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
  disabledButton: {
    opacity: 0.4,
    cursor: 'default',
  },
  icon: {
    fontSize: 16,
    width: 20,
    textAlign: 'center' as const,
  },
  editRow: {
    display: 'flex',
    gap: 4,
  },
  levelControl: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    padding: '4px 0',
  },
  levelBtn: {
    width: 28,
    height: 28,
    border: '1px solid #2a3a5e',
    borderRadius: 4,
    background: '#0d1b2a',
    color: '#e0e0e0',
    cursor: 'pointer',
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelDisplay: {
    flex: 1,
    textAlign: 'center' as const,
    color: '#4FC3F7',
    fontWeight: 'bold',
    fontSize: 14,
  },
  levelHint: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center' as const,
  },
};
