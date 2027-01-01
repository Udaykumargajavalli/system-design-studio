# System Design Architecture Studio

A locally hosted, interactive system design editor built for software engineering, distributed systems, cloud architecture, machine learning, and Generative AI / RAG architectures.

- **No login, no cloud, no subscriptions** — everything persists locally in your browser via IndexedDB.
- **Blank canvas workflow** — start from scratch with no clutter or forced templates.
- **Animated data flow engine** — smooth moving data packets, animated dashed arrows, directional/bidirectional flow, straight/curved/orthogonal connectors, labels, and per-edge or global speed/pause controls.
- **Comprehensive symbol library** — 206 categorized symbols across general infrastructure, databases, caching, messaging/streaming, AWS, Azure, GCP, DevOps, ML, GenAI/RAG, observability, apps/social/e-commerce, boundaries, and generic shapes, plus custom icon upload.

---

## Prerequisites

Install **Node.js** (version 18 or newer, LTS recommended) from [nodejs.org](https://nodejs.org/).

Verify in your terminal / Command Prompt:

```bash
node -v
npm -v
```

---

## Running Locally (macOS & Windows)

1. Open a terminal inside the project folder (`system_design_studio`):
   - **macOS:** Open Terminal and `cd path/to/system_design_studio`
   - **Windows:** Open PowerShell or Command Prompt and `cd path\to\system_design_studio`

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your browser to:
   ```
   http://localhost:5173
   ```

---

## Production Build

To create an optimized production bundle:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Core Workflows

### Animated Data Flow
1. Drag components (e.g., **Apache Kafka**, **ML Model**, **Vector Database**) from the left sidebar onto the canvas.
2. Hover any component to reveal its 4 glowing port handles (top, right, bottom, left).
3. Drag from one handle to another to create an animated connection.
4. Click any connection to edit its **label** (with presets like *Kafka event*, *HTTP request*, *Embedding*, *Prediction*), **path type** (Orthogonal / Curved / Straight), **direction** (Forward / Reverse / Bidirectional), **speed**, **packet style** (Dots / Packets / Pulse / None), **packet count**, **color**, and **animation toggle** in the right sidebar.
5. Use the top toolbar (or press `Space`) to play/pause all animations globally and adjust global speed.

### Grouping & Architecture Boundaries
- Drag any boundary from **Architecture Boundaries** (e.g., *AWS VPC*, *Public Subnet*, *Private Subnet*, *Kubernetes Cluster*, *ML Pipeline*).
- Drag components inside a boundary — they automatically nest inside it so dragging the boundary moves everything inside together.
- Or multi-select components (`Shift`-click or box-select) and press `Ctrl/Cmd + G` (or click the **Group** button) to wrap them in a resizable boundary.

### Local Persistence & Import/Export
- All changes **auto-save** to IndexedDB in your browser.
- Use **Open** to create, rename, duplicate, switch between, or delete multiple projects.
- Use **Export** to save as **Animated HTML** (self-contained interactive viewer with live animated data flow), **JSON** (full editable architecture + custom symbols), **PNG**, or **SVG**.
- Use **Import** to reload any exported `.json` architecture file.

### Extending the Symbol Library
- **From the UI:** Click **New Custom Symbol / Upload Icon** in the left sidebar to upload any SVG/PNG icon or pick a built-in icon. Custom symbols are saved locally in IndexedDB.
- **From code:** Import `registerSymbol` from `src/symbols/library.ts` or add entries to `BUILTIN_SYMBOLS`.

---

## Project Structure

```
src/
├── animation/      # Speed calculations, reduced-motion hook, label presets
├── canvas/         # FlowCanvas, smart AlignmentGuides, right-click ContextMenu
├── edges/          # DataFlowEdge (SVG animated packets, dashed arrows, labels)
├── grouping/       # Group, ungroup, auto-reparenting, alignment guide math
├── io/             # JSON import/export, PNG & SVG export
├── nodes/          # ArchitectureNode, BoundaryNode, ShapeNode, TextNode, StickyNoteNode
├── panels/         # LeftSidebar (symbol library), RightSidebar (properties inspector)
├── persistence/    # IndexedDB wrapper with localStorage fallback
├── store/          # Zustand store with undo/redo history & clipboard
├── symbols/        # Extensible 206-symbol catalog & locally bundled SVG icons
├── toolbar/        # TopToolbar, ProjectsModal, CustomSymbolModal, ShortcutsModal
├── types/          # TypeScript definitions
└── utils/          # Color helpers & ID generation
```
