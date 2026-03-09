# MyQuadro - Development Guide

## Project Overview
MyQuadro is a web-based 3D modeling tool for designing [Quadro](https://quadroworld.com/en) play structures. Quadro is a construction toy system with tubes, connectors, panels, and screws that snap together on a grid.

## Quick Reference

### Commands
- `npm run dev` — Start dev server (http://localhost:5173)
- `npm run build` — Production build (outputs to dist/)
- `npx tsc --noEmit` — Type-check without emitting
- `npx vite build` — Build and check for warnings

### Tech Stack
- **Vite** — Build tool
- **React 19** + **TypeScript** — UI framework
- **Three.js** via **@react-three/fiber** + **@react-three/drei** — 3D rendering
- **Zustand** — State management (single store in `src/store/modelStore.ts`)

## Architecture

### Data Model (Graph-Based)
The core model is a graph stored in `src/model/types.ts`:
- **Connectors** = nodes at integer 3D grid positions. Each grid unit = 35cm (one standard tube).
- **Tubes** = edges connecting two adjacent connectors (differ by 1 in exactly one axis).
- **Panels** = faces spanning 4 coplanar connectors.
- **QuadroModel** = the complete model with connectors, tubes, panels keyed by UUID.

### Key Design Decisions
- **Auto-connect**: When a connector is placed, tubes are automatically created to any adjacent connectors. This makes building fast and intuitive.
- **Position index**: `positionIndex` maps `"x,y,z"` string keys to connector IDs for O(1) position lookups.
- **Connector types are derived**: A connector's type (1-way through 6-way) is computed from how many tubes attach to it, via `updateConnectorTypes()`.
- **Build planes**: Invisible click planes exist at each Y-level where connectors exist (plus one level above), enabling multi-story building.

### File Structure
```
src/
├── model/
│   ├── types.ts             # Core TypeScript types (Connector, Tube, Panel, QuadroModel, ToolMode)
│   ├── parts.ts             # Parts catalog with real dimensions (TUBE_SPECS, CONNECTOR_SPECS, visual sizes)
│   └── serialization.ts     # JSON save/load, file download/upload
├── store/
│   ├── modelStore.ts        # Zustand store — ALL model state and actions
│   ├── undoStore.ts         # Undo/redo history (past/future model snapshots)
│   └── panelToolStore.ts    # Panel placement 4-corner selection workflow
├── viewport/
│   ├── Viewport.tsx          # R3F Canvas wrapper, lighting, orbit controls
│   ├── Grid3D.tsx            # Ground grid + click handler for placing connectors
│   ├── BuildPlanes.tsx       # Invisible planes at each Y-level for multi-story building + ghost preview
│   ├── ConnectorMesh.tsx     # Renders a single connector (sphere)
│   ├── TubeMesh.tsx          # Renders a single tube (cylinder aligned between two connectors)
│   ├── PanelMesh.tsx         # Renders a single panel (two triangles between 4 corners)
│   ├── GhostPreview.tsx      # (Unused — superseded by BuildPlanes ghost preview)
│   └── AxisLabels.tsx        # Colored X/Y/Z axis lines at origin
├── ui/
│   ├── Toolbar.tsx           # Left sidebar: tool buttons + file operations + keyboard shortcuts
│   ├── PartsList.tsx         # Right sidebar: bill of materials
│   ├── StatusBar.tsx         # Bottom bar: current tool + selection info + shortcut hints
│   └── ExportDialog.tsx     # Modal for exporting printable build guides as HTML
├── utils/
│   └── geometry.ts           # Grid math: posKey, snapToGrid, areAdjacent, midpoint, etc.
├── App.tsx                   # Layout shell
├── main.tsx                  # Entry point
└── index.css                 # Minimal reset styles
```

### Adding a New Part Type
1. Add the type to `src/model/types.ts`
2. Add specs/dimensions to `src/model/parts.ts`
3. Add store actions in `src/store/modelStore.ts`
4. Create a mesh component in `src/viewport/`
5. Add it to `Viewport.tsx` render loop
6. Update `PartsList.tsx` counts

### Adding a New Tool
1. Add the mode to `ToolMode` union in `types.ts`
2. Add button to `Toolbar.tsx` with keyboard shortcut
3. Handle the mode in relevant click handlers (ConnectorMesh, TubeMesh, BuildPlanes, etc.)
4. Update `StatusBar.tsx` help text

## Quadro Parts Reference
- **Standard tube**: 35cm long, 2.5cm diameter
- **Connectors**: Ball joints ~5cm diameter, 1-way through 6-way (number of connection points)
- **Panels**: Flat surfaces that fit between 4 connectors
- **Screws**: Secure panels to connectors (implicit in model, counted per panel corner)

## Style Guidelines
- Inline styles (React CSSProperties) for UI components — no CSS modules
- `import type` for type-only imports from @react-three/fiber (ThreeEvent)
- Store pattern: all model mutations go through the Zustand store
- UUID v4 for all part IDs
- Grid position keys: `"x,y,z"` string format via `posKey()`

### Undo/Redo System
- `src/store/undoStore.ts` — Separate store holding past/future model snapshots
- Model-mutating actions in `modelStore.ts` call `pushSnapshot()` before mutating
- "Internal" helpers (e.g. `addTubeInternal`) don't push snapshots — used by compound operations like `addConnector` which auto-connects adjacent tubes
- Max 50 undo steps; redo stack clears on new action

### Panel Tool Workflow
- `src/store/panelToolStore.ts` — Tracks 4-corner selection sequence
- User switches to Panel tool (P key), clicks 4 coplanar connectors
- On 4th click, auto-detects plane (xy/xz/yz) and creates the panel
- Selected corners highlighted in pink during selection

### Export System
- `src/ui/ExportDialog.tsx` — Modal dialog for exporting build guides
- Captures canvas screenshot via `preserveDrawingBuffer: true` on the WebGL renderer
- Generates self-contained HTML with embedded image, parts list, and dimensions
- Includes print button and print-friendly CSS

## Known Limitations (Current Iteration)
- Only standard-length tubes (no short/long tube placement yet)
- Panel corner ordering matters — clicking corners in wrong order may create non-planar panels
- Export captures single viewport angle (no multi-view export yet)
- No model name editing UI (defaults to "Untitled")
