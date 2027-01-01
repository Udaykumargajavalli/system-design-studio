import type { Edge, Node, Viewport } from '@xyflow/react';

export type ThemeMode = 'dark' | 'light';

export type NodeKind = 'component' | 'boundary' | 'shape' | 'text' | 'sticky';

export type ShapeType =
  | 'rectangle'
  | 'square'
  | 'rounded'
  | 'circle'
  | 'ellipse'
  | 'diamond'
  | 'cylinder'
  | 'cloud'
  | 'arrow'
  | 'user'
  | 'mobile'
  | 'browser'
  | 'cart'
  | 'message'
  | 'container';

export type BorderStyleType = 'solid' | 'dashed' | 'dotted' | 'none';

export type SymbolCategoryId =
  | 'general'
  | 'databases'
  | 'caching'
  | 'messaging'
  | 'cloud-aws'
  | 'cloud-azure'
  | 'cloud-gcp'
  | 'devops'
  | 'ml'
  | 'genai'
  | 'observability'
  | 'apps'
  | 'boundaries'
  | 'shapes'
  | 'custom';

export interface SymbolCategory {
  id: SymbolCategoryId;
  label: string;
  description?: string;
  defaultColor: string;
}

export interface SymbolDefinition {
  id: string;
  name: string;
  category: SymbolCategoryId;
  kind: NodeKind;
  shape?: ShapeType;
  icon: string; // Lucide icon key, custom SVG key ("svg:..."), or data URL ("data:...")
  color: string;
  bgColor?: string;
  description?: string;
  defaultWidth?: number;
  defaultHeight?: number;
  borderStyle?: BorderStyleType;
  tags?: string[];
  isCustom?: boolean;
  isBoundary?: boolean;
}

export interface ArchitectureNodeData extends Record<string, unknown> {
  label: string;
  subtitle?: string;
  description?: string;
  symbolId: string;
  kind: NodeKind;
  shape?: ShapeType;
  icon: string;
  color: string;
  bgColor?: string;
  borderStyle: BorderStyleType;
  borderWidth?: number;
  opacity?: number;
  locked?: boolean;
  badge?: string;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  isEditing?: boolean;
  showPorts?: boolean;
  boundaryTag?: string;
  width?: number;
  height?: number;
  notes?: string;
}

export type EdgeConnectorType = 'bezier' | 'smoothstep' | 'straight';

export type PacketStyle = 'dots' | 'packets' | 'pulse' | 'none';

export type FlowDirection = 'forward' | 'reverse' | 'bidirectional';

export interface DataFlowEdgeData extends Record<string, unknown> {
  label?: string;
  connectorType: EdgeConnectorType;
  color: string;
  strokeWidth: number;
  animated: boolean;
  dashed: boolean;
  speed: number; // multiplier: 0.25x to 4x
  direction: FlowDirection;
  packetStyle: PacketStyle;
  packetCount: number;
  packetSize?: number;
  showArrowhead: boolean;
  labelBg?: boolean;
  opacity?: number;
  notes?: string;
}

export type ArchitectureNode = Node<ArchitectureNodeData>;
export type DataFlowEdge = Edge<DataFlowEdgeData>;

export interface AlignmentGuide {
  orientation: 'horizontal' | 'vertical';
  position: number;
}

export interface ProjectAnimationSettings {
  isPlaying: boolean;
  globalSpeed: number; // 0.25 to 4
  respectReducedMotion: boolean;
}

export interface ProjectMeta {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  nodeCount: number;
  edgeCount: number;
}

export interface ArchitectureProject extends ProjectMeta {
  nodes: ArchitectureNode[];
  edges: DataFlowEdge[];
  viewport: Viewport;
  animation: ProjectAnimationSettings;
  snapToGrid: boolean;
  gridSize: number;
}

export interface ExportEnvelope {
  format: 'system-design-studio';
  version: 1;
  exportedAt: number;
  project: ArchitectureProject;
  customSymbols?: SymbolDefinition[];
}

export interface HistorySnapshot {
  nodes: ArchitectureNode[];
  edges: DataFlowEdge[];
}

export interface ClipboardData {
  nodes: ArchitectureNode[];
  edges: DataFlowEdge[];
}

export interface ContextMenuState {
  type: 'node' | 'edge' | 'pane';
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  targetId?: string;
}
