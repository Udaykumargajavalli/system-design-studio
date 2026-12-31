import type { ArchitectureNode, DataFlowEdge } from '../types/architecture';
import { getAbsolutePosition, getNodeDimensions } from '../grouping/groupUtils';

export interface BoundsBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Accurately computes the bounding box of an SVG path `d` string without
 * misinterpreting Arc (`A`) radii/rotation/flag parameters as coordinates.
 */
export function parseSvgPathPointsBounds(d: string): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const include = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return null;

  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;

  const nextNum = (): number => parseFloat(tokens[i++]);
  const hasNum = (): boolean => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }

    if (cmd === 'Z' || cmd === 'z') {
      cx = startX;
      cy = startY;
      continue;
    }

    if (!hasNum()) continue;

    switch (cmd) {
      case 'M': {
        cx = nextNum();
        cy = nextNum();
        startX = cx;
        startY = cy;
        include(cx, cy);
        cmd = 'L';
        break;
      }
      case 'm': {
        cx += nextNum();
        cy += nextNum();
        startX = cx;
        startY = cy;
        include(cx, cy);
        cmd = 'l';
        break;
      }
      case 'L':
      case 'T': {
        cx = nextNum();
        cy = nextNum();
        include(cx, cy);
        break;
      }
      case 'l':
      case 't': {
        cx += nextNum();
        cy += nextNum();
        include(cx, cy);
        break;
      }
      case 'H': {
        cx = nextNum();
        include(cx, cy);
        break;
      }
      case 'h': {
        cx += nextNum();
        include(cx, cy);
        break;
      }
      case 'V': {
        cy = nextNum();
        include(cx, cy);
        break;
      }
      case 'v': {
        cy += nextNum();
        include(cx, cy);
        break;
      }
      case 'C': {
        const x1 = nextNum();
        const y1 = nextNum();
        const x2 = nextNum();
        const y2 = nextNum();
        cx = nextNum();
        cy = nextNum();
        include(x1, y1);
        include(x2, y2);
        include(cx, cy);
        break;
      }
      case 'c': {
        const x1 = cx + nextNum();
        const y1 = cy + nextNum();
        const x2 = cx + nextNum();
        const y2 = cy + nextNum();
        cx += nextNum();
        cy += nextNum();
        include(x1, y1);
        include(x2, y2);
        include(cx, cy);
        break;
      }
      case 'S':
      case 'Q': {
        const x1 = nextNum();
        const y1 = nextNum();
        cx = nextNum();
        cy = nextNum();
        include(x1, y1);
        include(cx, cy);
        break;
      }
      case 's':
      case 'q': {
        const x1 = cx + nextNum();
        const y1 = cy + nextNum();
        cx += nextNum();
        cy += nextNum();
        include(x1, y1);
        include(cx, cy);
        break;
      }
      case 'A': {
        // rx, ry, x-axis-rotation, large-arc-flag, sweep-flag, x, y
        const rx = Math.abs(nextNum());
        const ry = Math.abs(nextNum());
        nextNum(); // rotation
        nextNum(); // large-arc
        nextNum(); // sweep
        const ex = nextNum();
        const ey = nextNum();
        include(ex, ey);
        // Slightly expand around the arc midpoint conservatively using radii capped at distance
        const padX = Math.min(rx, Math.abs(ex - cx));
        const padY = Math.min(ry, Math.abs(ey - cy));
        include(Math.min(cx, ex) - padX * 0.15, Math.min(cy, ey) - padY * 0.15);
        include(Math.max(cx, ex) + padX * 0.15, Math.max(cy, ey) + padY * 0.15);
        cx = ex;
        cy = ey;
        break;
      }
      case 'a': {
        const rx = Math.abs(nextNum());
        const ry = Math.abs(nextNum());
        nextNum();
        nextNum();
        nextNum();
        const ex = cx + nextNum();
        const ey = cy + nextNum();
        include(ex, ey);
        const padX = Math.min(rx, Math.abs(ex - cx));
        const padY = Math.min(ry, Math.abs(ey - cy));
        include(Math.min(cx, ex) - padX * 0.15, Math.min(cy, ey) - padY * 0.15);
        include(Math.max(cx, ex) + padX * 0.15, Math.max(cy, ey) + padY * 0.15);
        cx = ex;
        cy = ey;
        break;
      }
      default:
        i++;
        break;
    }
  }

  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}

/**
 * Extracts exact endpoints from an SVG path string using proper command parsing.
 */
export function getSvgPathEndpoints(d: string): {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  mx: number;
  my: number;
} | null {
  const bounds = parseSvgPathPointsBounds(d);
  if (!bounds) return null;

  const firstMove = d.match(/[Mm]\s*([-+]?(?:\d+\.?\d*|\.\d+))[,\s]+([-+]?(?:\d+\.?\d*|\.\d+))/);
  const sx = firstMove ? parseFloat(firstMove[1]) : bounds.minX;
  const sy = firstMove ? parseFloat(firstMove[2]) : bounds.minY;

  // Use last two numbers as target endpoint (valid for M/L/C/Q/A absolute commands)
  const nums = d.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  const tx = nums && nums.length >= 2 ? parseFloat(nums[nums.length - 2]) : bounds.maxX;
  const ty = nums && nums.length >= 2 ? parseFloat(nums[nums.length - 1]) : bounds.maxY;

  return {
    sx,
    sy,
    tx,
    ty,
    mx: (bounds.minX + bounds.maxX) / 2,
    my: (bounds.minY + bounds.maxY) / 2,
  };
}

/**
 * Computes the complete bounding box enclosing every node, boundary, shape,
 * and live rendered SVG edge path in flow space.
 */
export function computeFullDiagramBounds(
  nodes: ArchitectureNode[],
  edges: DataFlowEdge[],
  padding = 64
): BoundsBox {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const abs = getAbsolutePosition(node, nodeMap);
    const dim = getNodeDimensions(node);
    minX = Math.min(minX, abs.x);
    minY = Math.min(minY, abs.y);
    maxX = Math.max(maxX, abs.x + dim.width);
    maxY = Math.max(maxY, abs.y + dim.height);
  }

  for (const edge of edges) {
    const pathEl = document.querySelector(
      `path.react-flow__edge-path[id="${CSS.escape(edge.id)}"]`
    );
    const d = pathEl?.getAttribute('d');
    if (!d) continue;
    const eb = parseSvgPathPointsBounds(d);
    if (!eb) continue;
    minX = Math.min(minX, eb.minX);
    minY = Math.min(minY, eb.minY);
    maxX = Math.max(maxX, eb.maxX);
    maxY = Math.max(maxY, eb.maxY);
  }

  if (!Number.isFinite(minX)) {
    return { x: 0, y: 0, width: 800, height: 500 };
  }

  return {
    x: minX - padding,
    y: minY - padding,
    width: Math.max(320, Math.ceil(maxX - minX + padding * 2)),
    height: Math.max(240, Math.ceil(maxY - minY + padding * 2)),
  };
}
