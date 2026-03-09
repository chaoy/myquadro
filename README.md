# MyQuadro - 3D Designer for Quadro Play Structures

A web-based 3D modeling tool for designing [Quadro](https://quadroworld.com/en) play structures. Build, visualize, and generate building plans for your Quadro models.

## Features

- **3D Viewport** - Interactive 3D view with orbit controls (rotate, zoom, pan)
- **Grid-Based Building** - Place connectors on a 3D grid; adjacent connectors auto-connect with tubes
- **Parts Palette** - Connectors (1-6 way), standard tubes (35cm), and panels
- **Parts List** - Live bill of materials showing all parts and counts
- **Save/Load** - Export and import models as JSON files
- **Keyboard Shortcuts** - V (Select), C (Connector), E (Eraser)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## How to Use

1. Select the **Connector** tool (C key)
2. Click on the grid to place connectors (blue spheres)
3. Adjacent connectors are automatically connected with tubes (green cylinders)
4. Use **Eraser** (E key) to remove parts
5. Use **Select** (V key) to inspect parts
6. Save your model with the Save button

## Tech Stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)
- [Zustand](https://zustand-demo.pmnd.rs/) for state management

## Architecture

The model is graph-based:
- **Connectors** = nodes at integer grid positions (each grid unit = 35cm standard tube)
- **Tubes** = edges connecting adjacent connectors
- **Panels** = faces spanning rectangular areas between 4 coplanar connectors

```
src/
├── model/          # Data types, parts catalog, serialization
├── store/          # Zustand state management
├── viewport/       # Three.js 3D rendering and interaction
├── ui/             # React UI components (toolbar, parts list)
└── utils/          # Geometric utilities
```

## License

See [LICENSE](LICENSE) for details.
