import { toPng, toSvg } from 'html-to-image';
import type {
  ArchitectureNode,
  ArchitectureProject,
  DataFlowEdge,
  ExportEnvelope,
  SymbolDefinition,
} from '../types/architecture';
import { computeFullDiagramBounds } from '../utils/svgBounds';

function sanitizeFilename(name: string): string {
  return (name || 'architecture')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'architecture';
}

function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function exportProjectAsJSON(
  project: ArchitectureProject,
  customSymbols: SymbolDefinition[] = []
): void {
  const envelope: ExportEnvelope = {
    format: 'system-design-studio',
    version: 1,
    exportedAt: Date.now(),
    project,
    customSymbols,
  };
  const blob = new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${sanitizeFilename(project.name)}.json`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseImportedJSON(file: File): Promise<{
  project: ArchitectureProject;
  customSymbols: SymbolDefinition[];
}> {
  const text = await file.text();
  const raw = JSON.parse(text) as unknown;
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON file.');
  }

  const obj = raw as Record<string, unknown>;

  // Support both wrapped ExportEnvelope and raw ArchitectureProject
  if (obj.format === 'system-design-studio' && obj.project && typeof obj.project === 'object') {
    const project = obj.project as ArchitectureProject;
    if (!Array.isArray(project.nodes) || !Array.isArray(project.edges)) {
      throw new Error('Project file is missing nodes or edges.');
    }
    const customSymbols = Array.isArray(obj.customSymbols)
      ? (obj.customSymbols as SymbolDefinition[])
      : [];
    return { project, customSymbols };
  }

  if (Array.isArray(obj.nodes) && Array.isArray(obj.edges)) {
    const project = obj as unknown as ArchitectureProject;
    return {
      project: {
        ...project,
        name: project.name || file.name.replace(/\.json$/i, '') || 'Imported Architecture',
      },
      customSymbols: [],
    };
  }

  throw new Error('Unrecognized architecture JSON format.');
}

function getViewportElement(): HTMLElement | null {
  return document.querySelector('.react-flow__viewport') as HTMLElement | null;
}

function buildExportOptions(
  bounds: { x: number; y: number; width: number; height: number },
  backgroundColor: string
) {
  return {
    backgroundColor,
    width: bounds.width,
    height: bounds.height,
    cacheBust: true,
    style: {
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      transformOrigin: '0 0',
      overflow: 'visible',
      transform: `translate(${-bounds.x}px, ${-bounds.y}px) scale(1)`,
    },
    filter: (node: Node) => {
      if (!(node instanceof HTMLElement)) return true;
      const cls = node.classList;
      return !(
        cls.contains('react-flow__controls') ||
        cls.contains('react-flow__minimap') ||
        cls.contains('react-flow__panel') ||
        cls.contains('react-flow__resize-control') ||
        cls.contains('canvas-overlay-ui')
      );
    },
  };
}

export async function exportDiagramAsPNG(
  projectName: string,
  backgroundColor: string,
  nodes: ArchitectureNode[],
  edges: DataFlowEdge[]
): Promise<void> {
  const viewportEl = getViewportElement();
  if (!viewportEl) throw new Error('Canvas not found.');

  const bounds = computeFullDiagramBounds(nodes, edges, 64);
  const dataUrl = await toPng(viewportEl, {
    ...buildExportOptions(bounds, backgroundColor),
    pixelRatio: 2,
  });

  triggerDownload(dataUrl, `${sanitizeFilename(projectName)}.png`);
}

export async function exportDiagramAsSVG(
  projectName: string,
  backgroundColor: string,
  nodes: ArchitectureNode[],
  edges: DataFlowEdge[]
): Promise<void> {
  const viewportEl = getViewportElement();
  if (!viewportEl) throw new Error('Canvas not found.');

  const bounds = computeFullDiagramBounds(nodes, edges, 64);
  const dataUrl = await toSvg(viewportEl, buildExportOptions(bounds, backgroundColor));

  triggerDownload(dataUrl, `${sanitizeFilename(projectName)}.svg`);
}
