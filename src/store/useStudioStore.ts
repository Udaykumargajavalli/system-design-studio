import { create } from 'zustand';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type Viewport,
} from '@xyflow/react';
import type {
  AlignmentGuide,
  ArchitectureNode,
  ArchitectureNodeData,
  ArchitectureProject,
  ClipboardData,
  ContextMenuState,
  DataFlowEdge,
  DataFlowEdgeData,
  HistorySnapshot,
  ProjectMeta,
  SymbolDefinition,
  ThemeMode,
} from '../types/architecture';
import {
  deleteCustomSymbolFromDB,
  deleteProjectFromDB,
  getAppMeta,
  listProjectsFromDB,
  loadCustomSymbolsFromDB,
  loadProjectFromDB,
  saveCustomSymbolToDB,
  saveProjectToDB,
  setAppMeta,
} from '../persistence/storage';
import {
  autoReparentNode,
  groupSelectedNodes,
  sortNodesForParenting,
  ungroupNodes,
} from '../grouping/groupUtils';
import { createId } from '../utils/id';

const MAX_HISTORY = 60;
const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 };
let initInFlight = false;

export const DEFAULT_EDGE_DATA: DataFlowEdgeData = {
  label: '',
  connectorType: 'smoothstep',
  color: '#38bdf8',
  strokeWidth: 2,
  animated: true,
  dashed: true,
  speed: 1,
  direction: 'forward',
  packetStyle: 'dots',
  packetCount: 2,
  packetSize: 4,
  showArrowhead: true,
  labelBg: true,
  opacity: 1,
};

function createBlankProject(name = 'Untitled Architecture'): ArchitectureProject {
  const now = Date.now();
  return {
    id: createId('proj'),
    name,
    description: '',
    createdAt: now,
    updatedAt: now,
    nodeCount: 0,
    edgeCount: 0,
    nodes: [],
    edges: [],
    viewport: { ...DEFAULT_VIEWPORT },
    animation: {
      isPlaying: true,
      globalSpeed: 1,
      respectReducedMotion: true,
    },
    snapToGrid: true,
    gridSize: 16,
  };
}

function cloneSnapshot(nodes: ArchitectureNode[], edges: DataFlowEdge[]): HistorySnapshot {
  return {
    nodes: JSON.parse(JSON.stringify(nodes)) as ArchitectureNode[],
    edges: JSON.parse(JSON.stringify(edges)) as DataFlowEdge[],
  };
}

export interface StudioState {
  // Hydration
  initialized: boolean;

  // Theme & UI
  theme: ThemeMode;
  leftSidebarWidth: number;
  rightSidebarWidth: number;
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  showMinimap: boolean;
  showGuides: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;

  // Modals
  projectsModalOpen: boolean;
  customSymbolModalOpen: boolean;
  shortcutsModalOpen: boolean;
  contextMenu: ContextMenuState | null;

  // Active project
  projectId: string;
  projectName: string;
  projectDescription: string;
  projectCreatedAt: number;
  lastSavedAt: number | null;
  isDirty: boolean;
  projectsList: ProjectMeta[];

  // Diagram state
  nodes: ArchitectureNode[];
  edges: DataFlowEdge[];
  viewport: Viewport;
  alignmentGuides: AlignmentGuide[];

  // Animation
  isPlaying: boolean;
  globalSpeed: number;
  respectReducedMotion: boolean;
  userOverrodeReducedMotion: boolean;

  // History & clipboard
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  clipboard: ClipboardData | null;

  // Library state
  recentSymbols: string[];
  customSymbols: SymbolDefinition[];

  // Actions — init & persistence
  initialize: () => Promise<void>;
  saveCurrentProject: () => Promise<void>;
  refreshProjectsList: () => Promise<void>;
  createNewProject: (name?: string) => Promise<void>;
  openProject: (id: string) => Promise<void>;
  renameProject: (id: string, name: string) => Promise<void>;
  duplicateProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  importProject: (project: ArchitectureProject, extraSymbols?: SymbolDefinition[]) => Promise<void>;
  setProjectName: (name: string) => void;
  setProjectDescription: (description: string) => void;

  // Actions — diagram
  onNodesChange: (changes: NodeChange<ArchitectureNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<DataFlowEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  setViewport: (viewport: Viewport) => void;
  setAlignmentGuides: (guides: AlignmentGuide[]) => void;

  // Actions — node CRUD
  addNodeFromSymbol: (symbol: SymbolDefinition, position: { x: number; y: number }) => string;
  updateNodeData: (id: string, patch: Partial<ArchitectureNodeData>, recordHistory?: boolean) => void;
  updateNodeDimensions: (id: string, width: number, height: number) => void;
  setNodeEditing: (id: string, isEditing: boolean) => void;
  reparentAfterDrag: (id: string) => void;

  // Actions — edge CRUD
  updateEdgeData: (id: string, patch: Partial<DataFlowEdgeData>, recordHistory?: boolean) => void;
  reverseEdge: (id: string) => void;
  applyEdgeStyleToAll: (patch: Partial<DataFlowEdgeData>) => void;

  // Actions — selection, ordering, grouping, clipboard
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  deleteSelected: () => void;
  deleteNodeById: (id: string) => void;
  deleteEdgeById: (id: string) => void;
  copySelected: () => void;
  pasteClipboard: (offset?: { x: number; y: number }, exactPos?: { x: number; y: number }) => void;
  duplicateSelected: () => void;
  duplicateNodeById: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
  groupSelected: (label?: string, color?: string) => void;
  ungroupSelected: () => void;
  toggleLockSelected: () => void;
  toggleLockNode: (id: string) => void;
  bringForward: (id?: string) => void;
  sendBackward: (id?: string) => void;
  bringToFront: (id?: string) => void;
  sendToBack: (id?: string) => void;

  // Actions — animation
  setIsPlaying: (playing: boolean, manual?: boolean) => void;
  togglePlayPause: () => void;
  setGlobalSpeed: (speed: number) => void;
  setRespectReducedMotion: (respect: boolean) => void;

  // Actions — symbols
  recordRecentSymbol: (symbolId: string) => void;
  addCustomSymbol: (symbol: SymbolDefinition) => Promise<void>;
  removeCustomSymbol: (symbolId: string) => Promise<void>;

  // Actions — UI
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLeftSidebarWidth: (width: number) => void;
  setRightSidebarWidth: (width: number) => void;
  setLeftSidebarOpen: (open: boolean) => void;
  setRightSidebarOpen: (open: boolean) => void;
  setShowMinimap: (show: boolean) => void;
  setShowGuides: (show: boolean) => void;
  setShowGrid: (show: boolean) => void;
  setSnapToGrid: (snap: boolean) => void;
  setGridSize: (size: number) => void;
  setProjectsModalOpen: (open: boolean) => void;
  setCustomSymbolModalOpen: (open: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;
  setContextMenu: (menu: ContextMenuState | null) => void;

  // Toast helper
  toastMessage: string | null;
  toastTimer: number | null;
  showToast: (msg: string) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  initialized: false,

  theme: 'dark',
  leftSidebarWidth: 268,
  rightSidebarWidth: 288,
  leftSidebarOpen: true,
  rightSidebarOpen: true,
  showMinimap: true,
  showGuides: true,
  showGrid: true,
  snapToGrid: true,
  gridSize: 16,

  projectsModalOpen: false,
  customSymbolModalOpen: false,
  shortcutsModalOpen: false,
  contextMenu: null,

  projectId: createId('proj'),
  projectName: 'Untitled Architecture',
  projectDescription: '',
  projectCreatedAt: Date.now(),
  lastSavedAt: null,
  isDirty: false,
  projectsList: [],

  nodes: [],
  edges: [],
  viewport: { ...DEFAULT_VIEWPORT },
  alignmentGuides: [],

  isPlaying: true,
  globalSpeed: 1,
  respectReducedMotion: true,
  userOverrodeReducedMotion: false,

  past: [],
  future: [],
  clipboard: null,

  recentSymbols: [],
  customSymbols: [],

  toastMessage: null,
  toastTimer: null,

  showToast: (msg) => {
    const prev = get().toastTimer;
    if (prev) window.clearTimeout(prev);
    const timer = window.setTimeout(() => {
      set({ toastMessage: null, toastTimer: null });
    }, 2600);
    set({ toastMessage: msg, toastTimer: timer });
  },

  initialize: async () => {
    if (get().initialized || initInFlight) return;
    initInFlight = true;
    try {

    const savedTheme = await getAppMeta<ThemeMode>('theme');
    const savedRecent = (await getAppMeta<string[]>('recentSymbols')) ?? [];
    const customSymbols = await loadCustomSymbolsFromDB();
    const lastProjectId = await getAppMeta<string>('lastProjectId');
    const projects = await listProjectsFromDB();

    const theme: ThemeMode = savedTheme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', theme === 'dark');

    let activeProject: ArchitectureProject | null = null;
    if (lastProjectId) {
      activeProject = await loadProjectFromDB(lastProjectId);
    }
    if (!activeProject && projects.length > 0) {
      activeProject = await loadProjectFromDB(projects[0].id);
    }
    if (!activeProject) {
      activeProject = createBlankProject('Untitled Architecture');
      await saveProjectToDB(activeProject);
      await setAppMeta('lastProjectId', activeProject.id);
    }

    const updatedProjects = await listProjectsFromDB();

    set({
      initialized: true,
      theme,
      recentSymbols: savedRecent,
      customSymbols,
      projectsList: updatedProjects,
      projectId: activeProject.id,
      projectName: activeProject.name,
      projectDescription: activeProject.description ?? '',
      projectCreatedAt: activeProject.createdAt,
      lastSavedAt: activeProject.updatedAt,
      isDirty: false,
      nodes: sortNodesForParenting(activeProject.nodes ?? []),
      edges: activeProject.edges ?? [],
      viewport: activeProject.viewport ?? { ...DEFAULT_VIEWPORT },
      isPlaying: activeProject.animation?.isPlaying ?? true,
      globalSpeed: activeProject.animation?.globalSpeed ?? 1,
      respectReducedMotion: activeProject.animation?.respectReducedMotion ?? true,
      snapToGrid: activeProject.snapToGrid ?? true,
      gridSize: activeProject.gridSize ?? 16,
      past: [],
      future: [],
    });
    } finally {
      initInFlight = false;
    }
  },

  saveCurrentProject: async () => {
    const s = get();
    const project: ArchitectureProject = {
      id: s.projectId,
      name: s.projectName.trim() || 'Untitled Architecture',
      description: s.projectDescription,
      createdAt: s.projectCreatedAt,
      updatedAt: Date.now(),
      nodeCount: s.nodes.length,
      edgeCount: s.edges.length,
      nodes: s.nodes.map((n) => ({
        ...n,
        data: { ...n.data, isEditing: false },
      })),
      edges: s.edges,
      viewport: s.viewport,
      animation: {
        isPlaying: s.isPlaying,
        globalSpeed: s.globalSpeed,
        respectReducedMotion: s.respectReducedMotion,
      },
      snapToGrid: s.snapToGrid,
      gridSize: s.gridSize,
    };
    await saveProjectToDB(project);
    await setAppMeta('lastProjectId', project.id);
    const list = await listProjectsFromDB();
    set({ lastSavedAt: project.updatedAt, isDirty: false, projectsList: list });
  },

  refreshProjectsList: async () => {
    const list = await listProjectsFromDB();
    set({ projectsList: list });
  },

  createNewProject: async (name = 'Untitled Architecture') => {
    await get().saveCurrentProject();
    const blank = createBlankProject(name);
    await saveProjectToDB(blank);
    await setAppMeta('lastProjectId', blank.id);
    const list = await listProjectsFromDB();
    set({
      projectId: blank.id,
      projectName: blank.name,
      projectDescription: '',
      projectCreatedAt: blank.createdAt,
      lastSavedAt: blank.updatedAt,
      isDirty: false,
      projectsList: list,
      nodes: [],
      edges: [],
      viewport: { ...DEFAULT_VIEWPORT },
      past: [],
      future: [],
      alignmentGuides: [],
      contextMenu: null,
      projectsModalOpen: false,
    });
    get().showToast(`Created "${blank.name}"`);
  },

  openProject: async (id) => {
    const current = get();
    if (current.projectId === id) {
      set({ projectsModalOpen: false });
      return;
    }
    await current.saveCurrentProject();
    const project = await loadProjectFromDB(id);
    if (!project) {
      current.showToast('Could not open project');
      return;
    }
    await setAppMeta('lastProjectId', project.id);
    const list = await listProjectsFromDB();
    set({
      projectId: project.id,
      projectName: project.name,
      projectDescription: project.description ?? '',
      projectCreatedAt: project.createdAt,
      lastSavedAt: project.updatedAt,
      isDirty: false,
      projectsList: list,
      nodes: sortNodesForParenting(project.nodes ?? []),
      edges: project.edges ?? [],
      viewport: project.viewport ?? { ...DEFAULT_VIEWPORT },
      isPlaying: project.animation?.isPlaying ?? true,
      globalSpeed: project.animation?.globalSpeed ?? 1,
      respectReducedMotion: project.animation?.respectReducedMotion ?? true,
      snapToGrid: project.snapToGrid ?? true,
      gridSize: project.gridSize ?? 16,
      past: [],
      future: [],
      alignmentGuides: [],
      contextMenu: null,
      projectsModalOpen: false,
    });
    get().showToast(`Opened "${project.name}"`);
  },

  renameProject: async (id, name) => {
    const cleanName = name.trim() || 'Untitled Architecture';
    if (id === get().projectId) {
      set({ projectName: cleanName, isDirty: true });
      await get().saveCurrentProject();
    } else {
      const proj = await loadProjectFromDB(id);
      if (proj) {
        proj.name = cleanName;
        await saveProjectToDB(proj);
      }
      await get().refreshProjectsList();
    }
  },

  duplicateProject: async (id) => {
    const proj =
      id === get().projectId
        ? {
            id: get().projectId,
            name: get().projectName,
            description: get().projectDescription,
            createdAt: get().projectCreatedAt,
            updatedAt: Date.now(),
            nodeCount: get().nodes.length,
            edgeCount: get().edges.length,
            nodes: get().nodes,
            edges: get().edges,
            viewport: get().viewport,
            animation: {
              isPlaying: get().isPlaying,
              globalSpeed: get().globalSpeed,
              respectReducedMotion: get().respectReducedMotion,
            },
            snapToGrid: get().snapToGrid,
            gridSize: get().gridSize,
          }
        : await loadProjectFromDB(id);
    if (!proj) return;

    const now = Date.now();
    const copy: ArchitectureProject = {
      ...JSON.parse(JSON.stringify(proj)),
      id: createId('proj'),
      name: `${proj.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    await saveProjectToDB(copy);
    await get().refreshProjectsList();
    get().showToast(`Duplicated "${copy.name}"`);
  },

  deleteProject: async (id) => {
    await deleteProjectFromDB(id);
    const list = await listProjectsFromDB();
    if (id === get().projectId) {
      if (list.length > 0) {
        const next = await loadProjectFromDB(list[0].id);
        if (next) {
          await setAppMeta('lastProjectId', next.id);
          set({
            projectId: next.id,
            projectName: next.name,
            projectDescription: next.description ?? '',
            projectCreatedAt: next.createdAt,
            lastSavedAt: next.updatedAt,
            isDirty: false,
            projectsList: list,
            nodes: sortNodesForParenting(next.nodes ?? []),
            edges: next.edges ?? [],
            viewport: next.viewport ?? { ...DEFAULT_VIEWPORT },
            past: [],
            future: [],
          });
          get().showToast('Project deleted');
          return;
        }
      }
      const blank = createBlankProject('Untitled Architecture');
      await saveProjectToDB(blank);
      await setAppMeta('lastProjectId', blank.id);
      const refreshed = await listProjectsFromDB();
      set({
        projectId: blank.id,
        projectName: blank.name,
        projectDescription: '',
        projectCreatedAt: blank.createdAt,
        lastSavedAt: blank.updatedAt,
        isDirty: false,
        projectsList: refreshed,
        nodes: [],
        edges: [],
        viewport: { ...DEFAULT_VIEWPORT },
        past: [],
        future: [],
      });
    } else {
      set({ projectsList: list });
    }
    get().showToast('Project deleted');
  },

  importProject: async (project, extraSymbols = []) => {
    await get().saveCurrentProject();
    if (extraSymbols.length > 0) {
      const existing = new Set(get().customSymbols.map((c) => c.id));
      for (const sym of extraSymbols) {
        if (!existing.has(sym.id)) {
          await saveCustomSymbolToDB({ ...sym, isCustom: true, category: 'custom' });
        }
      }
      const reloaded = await loadCustomSymbolsFromDB();
      set({ customSymbols: reloaded });
    }

    const now = Date.now();
    const imported: ArchitectureProject = {
      ...project,
      id: createId('proj'),
      createdAt: now,
      updatedAt: now,
      nodes: sortNodesForParenting(project.nodes ?? []),
      edges: project.edges ?? [],
      viewport: project.viewport ?? { ...DEFAULT_VIEWPORT },
      animation: project.animation ?? {
        isPlaying: true,
        globalSpeed: 1,
        respectReducedMotion: true,
      },
      snapToGrid: project.snapToGrid ?? true,
      gridSize: project.gridSize ?? 16,
    };

    await saveProjectToDB(imported);
    await setAppMeta('lastProjectId', imported.id);
    const list = await listProjectsFromDB();
    set({
      projectId: imported.id,
      projectName: imported.name,
      projectDescription: imported.description ?? '',
      projectCreatedAt: imported.createdAt,
      lastSavedAt: imported.updatedAt,
      isDirty: false,
      projectsList: list,
      nodes: imported.nodes,
      edges: imported.edges,
      viewport: imported.viewport,
      isPlaying: imported.animation.isPlaying,
      globalSpeed: imported.animation.globalSpeed,
      respectReducedMotion: imported.animation.respectReducedMotion,
      snapToGrid: imported.snapToGrid,
      gridSize: imported.gridSize,
      past: [],
      future: [],
      projectsModalOpen: false,
    });
    get().showToast(`Imported "${imported.name}"`);
  },

  setProjectName: (name) => set({ projectName: name, isDirty: true }),
  setProjectDescription: (description) => set({ projectDescription: description, isDirty: true }),

  pushHistory: () => {
    const { nodes, edges, past } = get();
    const snapshot = cloneSnapshot(nodes, edges);
    const nextPast = past.length >= MAX_HISTORY ? [...past.slice(1), snapshot] : [...past, snapshot];
    set({ past: nextPast, future: [] });
  },

  onNodesChange: (changes) => {
    const currentNodes = get().nodes;
    const isMutating = changes.some(
      (c) =>
        c.type === 'position' ||
        c.type === 'dimensions' ||
        c.type === 'remove' ||
        c.type === 'add' ||
        c.type === 'replace'
    );
    const nextNodes = applyNodeChanges(changes, currentNodes);
    set({
      nodes: nextNodes,
      ...(isMutating ? { isDirty: true } : {}),
    });
  },

  onEdgesChange: (changes) => {
    const currentEdges = get().edges;
    const isMutating = changes.some((c) => c.type !== 'select');
    const nextEdges = applyEdgeChanges(changes, currentEdges);
    set({
      edges: nextEdges,
      ...(isMutating ? { isDirty: true } : {}),
    });
  },

  onConnect: (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    get().pushHistory();
    const newEdge: DataFlowEdge = {
      id: createId('edge'),
      type: 'dataFlow',
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? 'right',
      targetHandle: connection.targetHandle ?? 'left',
      data: { ...DEFAULT_EDGE_DATA },
      selected: true,
    };
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: false })),
      edges: addEdge(
        newEdge,
        state.edges.map((e) => ({ ...e, selected: false }))
      ),
      isDirty: true,
    }));
  },

  setViewport: (viewport) => set({ viewport }),
  setAlignmentGuides: (alignmentGuides) => set({ alignmentGuides }),

  addNodeFromSymbol: (symbol, position) => {
    get().pushHistory();
    const id = createId('node');
    const isBoundary = symbol.kind === 'boundary';
    const isShape = symbol.kind === 'shape';
    const isText = symbol.kind === 'text';
    const isSticky = symbol.kind === 'sticky';

    const width =
      symbol.defaultWidth ??
      (isBoundary ? 380 : isSticky ? 180 : isText ? 160 : isShape ? 140 : 196);
    const height =
      symbol.defaultHeight ??
      (isBoundary ? 250 : isSticky ? 120 : isText ? 38 : isShape ? (symbol.shape === 'circle' || symbol.shape === 'diamond' ? 110 : 84) : 70);

    const nodeType = isBoundary
      ? 'boundaryNode'
      : isShape
      ? 'shapeNode'
      : isText
      ? 'textNode'
      : isSticky
      ? 'stickyNode'
      : 'architectureNode';

    const node: ArchitectureNode = {
      id,
      type: nodeType,
      position: {
        x: Math.round(position.x - width / 2),
        y: Math.round(position.y - height / 2),
      },
      width,
      height,
      style: { width, height },
      zIndex: isBoundary ? -10 : 1,
      selected: true,
      data: {
        label: symbol.name,
        subtitle: isBoundary ? undefined : symbol.description ? '' : undefined,
        description: symbol.description ?? '',
        symbolId: symbol.id,
        kind: symbol.kind,
        shape: symbol.shape,
        icon: symbol.icon,
        color: symbol.color,
        bgColor: symbol.bgColor ?? '',
        borderStyle: symbol.borderStyle ?? (isBoundary ? 'dashed' : isText ? 'none' : 'solid'),
        borderWidth: isBoundary ? 1.5 : isText ? 0 : 1.5,
        opacity: 1,
        locked: false,
        boundaryTag: isBoundary ? symbol.name.toUpperCase().slice(0, 18) : undefined,
        width,
        height,
        fontSize: isText ? 18 : isSticky ? 13 : 13,
      },
    };

    set((state) => ({
      nodes: sortNodesForParenting([
        ...state.nodes.map((n) => ({ ...n, selected: false })),
        node,
      ]),
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      isDirty: true,
    }));

    get().recordRecentSymbol(symbol.id);
    return id;
  },

  updateNodeData: (id, patch, recordHistory = true) => {
    if (recordHistory) get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== id) return n;
        const nextStyle = { ...n.style };
        if (patch.width !== undefined) nextStyle.width = patch.width;
        if (patch.height !== undefined) nextStyle.height = patch.height;
        return {
          ...n,
          draggable: patch.locked !== undefined ? !patch.locked : n.draggable,
          width: patch.width ?? n.width,
          height: patch.height ?? n.height,
          style: nextStyle,
          data: { ...n.data, ...patch },
        };
      }),
      isDirty: true,
    }));
  },

  updateNodeDimensions: (id, width, height) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              width: Math.round(width),
              height: Math.round(height),
              style: { ...n.style, width: Math.round(width), height: Math.round(height) },
              data: { ...n.data, width: Math.round(width), height: Math.round(height) },
            }
          : n
      ),
      isDirty: true,
    }));
  },

  setNodeEditing: (id, isEditing) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, isEditing } } : n.data.isEditing ? { ...n, data: { ...n.data, isEditing: false } } : n
      ),
    }));
  },

  reparentAfterDrag: (id) => {
    set((state) => ({
      nodes: autoReparentNode(state.nodes, id),
      isDirty: true,
    }));
  },

  updateEdgeData: (id, patch, recordHistory = true) => {
    if (recordHistory) get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) =>
        e.id === id ? { ...e, data: { ...(e.data ?? DEFAULT_EDGE_DATA), ...patch } } : e
      ),
      isDirty: true,
    }));
  },

  reverseEdge: (id) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== id) return e;
        return {
          ...e,
          source: e.target,
          target: e.source,
          sourceHandle: e.targetHandle,
          targetHandle: e.sourceHandle,
        };
      }),
      isDirty: true,
    }));
  },

  applyEdgeStyleToAll: (patch) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) => ({
        ...e,
        data: { ...(e.data ?? DEFAULT_EDGE_DATA), ...patch },
      })),
      isDirty: true,
    }));
    get().showToast('Applied style to all connections');
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const currentSnap = cloneSnapshot(nodes, edges);
    set({
      past: past.slice(0, -1),
      future: [currentSnap, ...future.slice(0, MAX_HISTORY - 1)],
      nodes: previous.nodes,
      edges: previous.edges,
      isDirty: true,
    });
  },

  redo: () => {
    const { past, future, nodes, edges } = get();
    if (future.length === 0) return;
    const next = future[0];
    const currentSnap = cloneSnapshot(nodes, edges);
    set({
      past: [...past.slice(-(MAX_HISTORY - 1)), currentSnap],
      future: future.slice(1),
      nodes: next.nodes,
      edges: next.edges,
      isDirty: true,
    });
  },

  deleteSelected: () => {
    const { nodes, edges } = get();
    const selectedNodeIds = new Set(nodes.filter((n) => n.selected && !n.data.locked).map((n) => n.id));
    const lockedCount = nodes.filter((n) => n.selected && n.data.locked).length;
    const selectedEdgeIds = new Set(edges.filter((e) => e.selected).map((e) => e.id));
    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) {
      if (lockedCount > 0) get().showToast('Unlock component before deleting');
      return;
    }

    get().pushHistory();

    // Cascade delete children of deleted boundary nodes
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of nodes) {
        if (n.parentId && selectedNodeIds.has(n.parentId) && !selectedNodeIds.has(n.id)) {
          selectedNodeIds.add(n.id);
          changed = true;
        }
      }
    }

    set({
      nodes: nodes.filter((n) => !selectedNodeIds.has(n.id)),
      edges: edges.filter(
        (e) =>
          !selectedEdgeIds.has(e.id) &&
          !selectedNodeIds.has(e.source) &&
          !selectedNodeIds.has(e.target)
      ),
      isDirty: true,
    });
  },

  deleteNodeById: (id) => {
    const { nodes, edges } = get();
    const target = nodes.find((n) => n.id === id);
    if (!target || target.data.locked) return;
    get().pushHistory();
    const toRemove = new Set([id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of nodes) {
        if (n.parentId && toRemove.has(n.parentId) && !toRemove.has(n.id)) {
          toRemove.add(n.id);
          changed = true;
        }
      }
    }
    set({
      nodes: nodes.filter((n) => !toRemove.has(n.id)),
      edges: edges.filter((e) => !toRemove.has(e.source) && !toRemove.has(e.target)),
      isDirty: true,
    });
  },

  deleteEdgeById: (id) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== id),
      isDirty: true,
    }));
  },

  copySelected: () => {
    const { nodes, edges } = get();
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;

    const ids = new Set(selectedNodes.map((n) => n.id));
    // Include descendants of selected boundaries
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of nodes) {
        if (n.parentId && ids.has(n.parentId) && !ids.has(n.id)) {
          ids.add(n.id);
          changed = true;
        }
      }
    }

    const copiedNodes = JSON.parse(
      JSON.stringify(nodes.filter((n) => ids.has(n.id)))
    ) as ArchitectureNode[];
    const copiedEdges = JSON.parse(
      JSON.stringify(edges.filter((e) => ids.has(e.source) && ids.has(e.target)))
    ) as DataFlowEdge[];

    set({ clipboard: { nodes: copiedNodes, edges: copiedEdges } });
    get().showToast(`Copied ${copiedNodes.length} item${copiedNodes.length === 1 ? '' : 's'}`);
  },

  pasteClipboard: (offset = { x: 36, y: 36 }, exactPos) => {
    const { clipboard } = get();
    if (!clipboard || clipboard.nodes.length === 0) return;

    get().pushHistory();
    const idMap = new Map<string, string>();
    for (const n of clipboard.nodes) {
      idMap.set(n.id, createId('node'));
    }

    const topLevelNodes = clipboard.nodes.filter((n) => !n.parentId || !idMap.has(n.parentId));
    let deltaX = offset.x;
    let deltaY = offset.y;

    if (exactPos && topLevelNodes.length > 0) {
      const minX = Math.min(...topLevelNodes.map((n) => n.position.x));
      const minY = Math.min(...topLevelNodes.map((n) => n.position.y));
      deltaX = exactPos.x - minX;
      deltaY = exactPos.y - minY;
    }

    const newNodes: ArchitectureNode[] = clipboard.nodes.map((n) => {
      const newId = idMap.get(n.id)!;
      const mappedParent = n.parentId && idMap.has(n.parentId) ? idMap.get(n.parentId) : undefined;
      return {
        ...JSON.parse(JSON.stringify(n)),
        id: newId,
        parentId: mappedParent,
        position: mappedParent
          ? { ...n.position }
          : { x: Math.round(n.position.x + deltaX), y: Math.round(n.position.y + deltaY) },
        selected: !mappedParent,
        data: { ...n.data, locked: false, isEditing: false },
      };
    });

    const newEdges: DataFlowEdge[] = clipboard.edges.map((e) => ({
      ...JSON.parse(JSON.stringify(e)),
      id: createId('edge'),
      source: idMap.get(e.source)!,
      target: idMap.get(e.target)!,
      selected: false,
    }));

    set((state) => ({
      nodes: sortNodesForParenting([
        ...state.nodes.map((n) => ({ ...n, selected: false })),
        ...newNodes,
      ]),
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      isDirty: true,
    }));
  },

  duplicateSelected: () => {
    const selected = get().nodes.filter((n) => n.selected);
    if (selected.length === 0) return;
    get().copySelected();
    get().pasteClipboard({ x: 40, y: 40 });
  },

  duplicateNodeById: (id) => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: n.id === id })),
      edges: state.edges.map((e) => ({ ...e, selected: false })),
    }));
    get().duplicateSelected();
  },

  selectAll: () => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: true })),
      edges: state.edges.map((e) => ({ ...e, selected: true })),
    }));
  },

  clearSelection: () => {
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: false })),
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      contextMenu: null,
    }));
  },

  groupSelected: (label = 'Group Boundary', color = '#6366f1') => {
    const selectedIds = get().nodes.filter((n) => n.selected).map((n) => n.id);
    if (selectedIds.length === 0) {
      get().showToast('Select components to group');
      return;
    }
    get().pushHistory();
    const { nodes, groupId } = groupSelectedNodes(get().nodes, selectedIds, label, color);
    if (groupId) {
      set({ nodes, isDirty: true });
      get().showToast('Grouped into boundary');
    }
  },

  ungroupSelected: () => {
    const boundaryIds = get()
      .nodes.filter((n) => n.selected && n.data.kind === 'boundary')
      .map((n) => n.id);
    if (boundaryIds.length === 0) return;
    get().pushHistory();
    set((state) => ({
      nodes: ungroupNodes(state.nodes, boundaryIds),
      isDirty: true,
    }));
    get().showToast('Ungrouped boundary');
  },

  toggleLockSelected: () => {
    const selected = get().nodes.filter((n) => n.selected);
    if (selected.length === 0) return;
    get().pushHistory();
    const allLocked = selected.every((n) => n.data.locked);
    const nextLocked = !allLocked;
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.selected
          ? { ...n, draggable: !nextLocked, data: { ...n.data, locked: nextLocked } }
          : n
      ),
      isDirty: true,
    }));
    get().showToast(nextLocked ? 'Locked selected' : 'Unlocked selected');
  },

  toggleLockNode: (id) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== id) return n;
        const nextLocked = !n.data.locked;
        return { ...n, draggable: !nextLocked, data: { ...n.data, locked: nextLocked } };
      }),
      isDirty: true,
    }));
  },

  bringForward: (id) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) => {
        const match = id ? n.id === id : n.selected;
        return match ? { ...n, zIndex: (n.zIndex ?? 0) + 1 } : n;
      }),
      isDirty: true,
    }));
  },

  sendBackward: (id) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) => {
        const match = id ? n.id === id : n.selected;
        return match ? { ...n, zIndex: (n.zIndex ?? 0) - 1 } : n;
      }),
      isDirty: true,
    }));
  },

  bringToFront: (id) => {
    get().pushHistory();
    const maxZ = Math.max(0, ...get().nodes.map((n) => n.zIndex ?? 0));
    set((state) => ({
      nodes: state.nodes.map((n) => {
        const match = id ? n.id === id : n.selected;
        return match ? { ...n, zIndex: maxZ + 1 } : n;
      }),
      isDirty: true,
    }));
  },

  sendToBack: (id) => {
    get().pushHistory();
    const minZ = Math.min(0, ...get().nodes.map((n) => n.zIndex ?? 0));
    set((state) => ({
      nodes: state.nodes.map((n) => {
        const match = id ? n.id === id : n.selected;
        return match ? { ...n, zIndex: minZ - 1 } : n;
      }),
      isDirty: true,
    }));
  },

  setIsPlaying: (isPlaying, manual = false) =>
    set({
      isPlaying,
      isDirty: true,
      ...(manual ? { userOverrodeReducedMotion: true } : {}),
    }),
  togglePlayPause: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
      isDirty: true,
      userOverrodeReducedMotion: true,
    })),
  setGlobalSpeed: (globalSpeed) => set({ globalSpeed, isDirty: true }),
  setRespectReducedMotion: (respectReducedMotion) => set({ respectReducedMotion, isDirty: true }),

  recordRecentSymbol: (symbolId) => {
    set((state) => {
      const next = [symbolId, ...state.recentSymbols.filter((id) => id !== symbolId)].slice(0, 12);
      void setAppMeta('recentSymbols', next);
      return { recentSymbols: next };
    });
  },

  addCustomSymbol: async (symbol) => {
    const clean: SymbolDefinition = { ...symbol, isCustom: true, category: 'custom' };
    await saveCustomSymbolToDB(clean);
    set((state) => ({
      customSymbols: [clean, ...state.customSymbols.filter((s) => s.id !== clean.id)],
    }));
    get().showToast(`Added custom symbol "${clean.name}"`);
  },

  removeCustomSymbol: async (symbolId) => {
    await deleteCustomSymbolFromDB(symbolId);
    set((state) => ({
      customSymbols: state.customSymbols.filter((s) => s.id !== symbolId),
      recentSymbols: state.recentSymbols.filter((id) => id !== symbolId),
    }));
    get().showToast('Removed custom symbol');
  },

  setTheme: (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    void setAppMeta('theme', theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  setLeftSidebarWidth: (leftSidebarWidth) =>
    set({ leftSidebarWidth: Math.max(210, Math.min(440, leftSidebarWidth)) }),
  setRightSidebarWidth: (rightSidebarWidth) =>
    set({ rightSidebarWidth: Math.max(230, Math.min(440, rightSidebarWidth)) }),
  setLeftSidebarOpen: (leftSidebarOpen) => set({ leftSidebarOpen }),
  setRightSidebarOpen: (rightSidebarOpen) => set({ rightSidebarOpen }),
  setShowMinimap: (showMinimap) => set({ showMinimap }),
  setShowGuides: (showGuides) => set({ showGuides }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setSnapToGrid: (snapToGrid) => set({ snapToGrid, isDirty: true }),
  setGridSize: (gridSize) => set({ gridSize, isDirty: true }),
  setProjectsModalOpen: (projectsModalOpen) => set({ projectsModalOpen }),
  setCustomSymbolModalOpen: (customSymbolModalOpen) => set({ customSymbolModalOpen }),
  setShortcutsModalOpen: (shortcutsModalOpen) => set({ shortcutsModalOpen }),
  setContextMenu: (contextMenu) => set({ contextMenu }),
}));
