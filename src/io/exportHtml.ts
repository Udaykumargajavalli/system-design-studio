import type {
  ArchitectureProject,
  DataFlowEdgeData,
  ThemeMode,
} from '../types/architecture';
import { getAbsolutePosition, getNodeDimensions } from '../grouping/groupUtils';
import {
  estimateEdgeDurationSeconds,
  getDashAnimationDuration,
} from '../animation/engine';
import { hexToRgba } from '../utils/colors';
import { getSvgPathEndpoints, parseSvgPathPointsBounds } from '../utils/svgBounds';

function sanitizeFilename(name: string): string {
  return (
    (name || 'architecture')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'architecture'
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str: string): string {
  return escapeHtml(str);
}

function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

const DEFAULT_EDGE_DATA: DataFlowEdgeData = {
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

function extractNodeIconMarkup(nodeId: string): string {
  const nodeEl = document.querySelector(
    `.react-flow__node[data-id="${CSS.escape(nodeId)}"]`
  );
  if (!nodeEl) return '';
  // Look inside the icon wrapper (first SVG or IMG that isn't a shape background)
  const img = nodeEl.querySelector('img');
  if (img) return img.outerHTML;
  const svgs = nodeEl.querySelectorAll('svg');
  for (const svg of svgs) {
    if (svg.classList.contains('absolute')) continue;
    return svg.outerHTML;
  }
  return '';
}

function extractEdgeDomPath(edgeId: string): string | null {
  const byId = document.querySelector(`path.react-flow__edge-path[id="${CSS.escape(edgeId)}"]`);
  if (byId) {
    const d = byId.getAttribute('d');
    if (d) return d;
  }
  const edgeGroup = document.querySelector(
    `.react-flow__edge[data-id="${CSS.escape(edgeId)}"] path.react-flow__edge-path`
  );
  return edgeGroup?.getAttribute('d') ?? null;
}

function buildFallbackPath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  connectorType: string
): string {
  if (connectorType === 'straight') {
    return `M ${sx} ${sy} L ${tx} ${ty}`;
  }
  const mx = (sx + tx) / 2;
  return `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx} ${ty}`;
}

function parsePathBounds(d: string) {
  return parseSvgPathPointsBounds(d);
}

function getEndpointsFromPath(d: string) {
  return getSvgPathEndpoints(d);
}

function buildPacketMarkup(params: {
  edgePath: string;
  packetStyle: string;
  packetCount: number;
  packetSize: number;
  color: string;
  durationSec: number;
  reverse?: boolean;
  speedAttr: number;
}): string {
  const {
    edgePath,
    packetStyle,
    packetCount,
    packetSize,
    color,
    durationSec,
    reverse,
    speedAttr,
  } = params;

  if (packetStyle === 'none' || packetCount <= 0) return '';
  const count = Math.max(1, Math.min(6, packetCount));
  const out: string[] = [];

  for (let i = 0; i < count; i++) {
    const beginOffset = -((durationSec / count) * i);
    const reverseAttrs = reverse ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : '';
    const dataAttrs = `data-base-dur="${durationSec.toFixed(3)}" data-edge-speed="${speedAttr}" data-slot="${i}" data-count="${count}"`;

    if (packetStyle === 'packets') {
      const w = packetSize * 2.8;
      const h = packetSize * 1.45;
      out.push(
        `<g class="flow-packet" pointer-events="none">
          <rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}" fill="${escapeAttr(color)}" stroke="#ffffff" stroke-width="0.8" stroke-opacity="0.78" style="filter: drop-shadow(0 0 4px ${escapeAttr(color)});" />
          <animateMotion ${dataAttrs} dur="${durationSec.toFixed(2)}s" begin="${beginOffset.toFixed(2)}s" repeatCount="indefinite" rotate="auto" path="${escapeAttr(edgePath)}"${reverseAttrs} />
        </g>`
      );
    } else if (packetStyle === 'pulse') {
      out.push(
        `<g class="flow-packet" pointer-events="none">
          <circle r="${(packetSize * 2.1).toFixed(1)}" fill="${escapeAttr(color)}" opacity="0.28" />
          <circle r="${(packetSize * 1.05).toFixed(1)}" fill="${escapeAttr(color)}" opacity="0.95" />
          <circle r="${(packetSize * 0.45).toFixed(1)}" fill="#ffffff" />
          <animateMotion ${dataAttrs} dur="${durationSec.toFixed(2)}s" begin="${beginOffset.toFixed(2)}s" repeatCount="indefinite" path="${escapeAttr(edgePath)}"${reverseAttrs} />
        </g>`
      );
    } else {
      out.push(
        `<g class="flow-packet" pointer-events="none">
          <circle r="${(packetSize * 1.55).toFixed(1)}" fill="${escapeAttr(color)}" opacity="0.26" />
          <circle r="${packetSize.toFixed(1)}" fill="${escapeAttr(color)}" stroke="#ffffff" stroke-width="0.7" stroke-opacity="0.72" />
          <animateMotion ${dataAttrs} dur="${durationSec.toFixed(2)}s" begin="${beginOffset.toFixed(2)}s" repeatCount="indefinite" path="${escapeAttr(edgePath)}"${reverseAttrs} />
        </g>`
      );
    }
  }

  return out.join('\n');
}

function renderShapeBackgroundSvg(
  shape: string,
  accent: string,
  fill: string,
  strokeDash: string | undefined,
  strokeWidth: number,
  isDark: boolean
): string {
  const stroke = hexToRgba(accent, 0.88);
  const dashAttr = strokeDash ? ` stroke-dasharray="${strokeDash}"` : '';
  switch (shape) {
    case 'square':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="shape-svg"><rect x="2" y="2" width="96" height="96" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /></svg>`;
    case 'circle':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="shape-svg"><ellipse cx="50" cy="50" rx="48" ry="48" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /></svg>`;
    case 'ellipse':
      return `<svg viewBox="0 0 120 76" preserveAspectRatio="none" class="shape-svg"><ellipse cx="60" cy="38" rx="57" ry="35" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /></svg>`;
    case 'user':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin meet" class="shape-svg" style="padding:4px;"><circle cx="50" cy="24" r="16" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.4).toFixed(1)}"${dashAttr} /><path d="M18 76 C18 54 32 45 50 45 C68 45 82 54 82 76 Z" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.4).toFixed(1)}"${dashAttr} stroke-linejoin="round" /></svg>`;
    case 'mobile':
      return `<svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMin meet" class="shape-svg" style="padding:4px;"><rect x="18" y="4" width="44" height="72" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.4).toFixed(1)}"${dashAttr} /><line x1="33" y1="11" x2="47" y2="11" stroke="${stroke}" stroke-width="${(strokeWidth * 1.2).toFixed(1)}" stroke-linecap="round" /><rect x="23" y="16" width="34" height="48" rx="2" fill="none" stroke="${stroke}" stroke-width="${(strokeWidth * 0.9).toFixed(1)}" opacity="0.55" /><circle cx="40" cy="70" r="2.2" fill="${stroke}" /></svg>`;
    case 'browser':
      return `<svg viewBox="0 0 120 96" preserveAspectRatio="xMidYMin meet" class="shape-svg" style="padding:4px;"><rect x="6" y="4" width="108" height="68" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.4).toFixed(1)}"${dashAttr} /><line x1="6" y1="20" x2="114" y2="20" stroke="${stroke}" stroke-width="${(strokeWidth * 1.2).toFixed(1)}" /><circle cx="17" cy="12" r="2.4" fill="${stroke}" opacity="0.85" /><circle cx="26" cy="12" r="2.4" fill="${stroke}" opacity="0.65" /><circle cx="35" cy="12" r="2.4" fill="${stroke}" opacity="0.45" /><rect x="44" y="8.5" width="60" height="7" rx="3.5" fill="none" stroke="${stroke}" stroke-width="${(strokeWidth * 0.85).toFixed(1)}" opacity="0.65" /><line x1="18" y1="34" x2="66" y2="34" stroke="${stroke}" stroke-width="${(strokeWidth * 1.1).toFixed(1)}" stroke-linecap="round" opacity="0.5" /><line x1="18" y1="45" x2="102" y2="45" stroke="${stroke}" stroke-width="${(strokeWidth * 0.95).toFixed(1)}" stroke-linecap="round" opacity="0.35" /><line x1="18" y1="55" x2="88" y2="55" stroke="${stroke}" stroke-width="${(strokeWidth * 0.95).toFixed(1)}" stroke-linecap="round" opacity="0.35" /></svg>`;
    case 'cart':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin meet" class="shape-svg" style="padding:4px;"><path d="M12 16 H23 L31 58 H74 L83 28 H26" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.6).toFixed(1)}"${dashAttr} stroke-linecap="round" stroke-linejoin="round" /><circle cx="38" cy="70" r="6" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.5).toFixed(1)}" /><circle cx="69" cy="70" r="6" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.5).toFixed(1)}" /></svg>`;
    case 'message':
      return `<svg viewBox="0 0 110 100" preserveAspectRatio="xMidYMin meet" class="shape-svg" style="padding:4px;"><path d="M14 14 H96 A8 8 0 0 1 104 22 V56 A8 8 0 0 1 96 64 H44 L24 79 V64 H14 A8 8 0 0 1 6 56 V22 A8 8 0 0 1 14 14 Z" fill="${fill}" stroke="${stroke}" stroke-width="${(strokeWidth * 1.5).toFixed(1)}"${dashAttr} stroke-linejoin="round" /><circle cx="38" cy="39" r="4.5" fill="${stroke}" /><circle cx="55" cy="39" r="4.5" fill="${stroke}" /><circle cx="72" cy="39" r="4.5" fill="${stroke}" /></svg>`;
    case 'diamond':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="shape-svg"><polygon points="50,2 98,50 50,98 2,50" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} stroke-linejoin="round" /></svg>`;
    case 'cylinder':
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="shape-svg"><path d="M4,18 L4,82 A46,14 0 0,0 96,82 L96,18 Z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /><ellipse cx="50" cy="18" rx="46" ry="14" fill="${hexToRgba(accent, isDark ? 0.24 : 0.2)}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /></svg>`;
    case 'cloud':
      return `<svg viewBox="0 0 120 80" preserveAspectRatio="none" class="shape-svg"><path d="M28,68 H94 C106,68 115,60 115,49 C115,39 107,31 97,30 C94,15 80,6 64,6 C48,6 35,16 32,31 C18,32 7,41 7,51 C7,61 16,68 28,68 Z" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} stroke-linejoin="round" /></svg>`;
    case 'arrow':
      return `<svg viewBox="0 0 140 60" preserveAspectRatio="none" class="shape-svg"><polygon points="2,18 96,18 96,4 138,30 96,56 96,42 2,42" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} stroke-linejoin="round" /></svg>`;
    default:
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="shape-svg"><rect x="2" y="2" width="96" height="96" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${dashAttr} /></svg>`;
  }
}

export function exportDiagramAsAnimatedHTML(
  project: ArchitectureProject,
  theme: ThemeMode
): void {
  const isDark = theme === 'dark';
  const nodes = project.nodes ?? [];
  const edges = project.edges ?? [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // 1. Compute bounding box of all nodes (in absolute flow coordinates)
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const nodeGeometries = nodes.map((node) => {
    const abs = getAbsolutePosition(node, nodeMap);
    const dim = getNodeDimensions(node);
    minX = Math.min(minX, abs.x);
    minY = Math.min(minY, abs.y);
    maxX = Math.max(maxX, abs.x + dim.width);
    maxY = Math.max(maxY, abs.y + dim.height);
    return { node, x: abs.x, y: abs.y, width: dim.width, height: dim.height };
  });

  // 2. Collect edge SVG paths (preferring exact live DOM paths from React Flow)
  const edgeGeometries = edges.map((edge) => {
    const domPath = extractEdgeDomPath(edge.id);
    const srcNode = nodeMap.get(edge.source);
    const tgtNode = nodeMap.get(edge.target);
    const srcAbs = srcNode ? getAbsolutePosition(srcNode, nodeMap) : { x: 0, y: 0 };
    const tgtAbs = tgtNode ? getAbsolutePosition(tgtNode, nodeMap) : { x: 200, y: 0 };
    const srcDim = srcNode ? getNodeDimensions(srcNode) : { width: 176, height: 68 };
    const tgtDim = tgtNode ? getNodeDimensions(tgtNode) : { width: 176, height: 68 };

    const data = { ...DEFAULT_EDGE_DATA, ...(edge.data ?? {}) };
    const path =
      domPath ||
      buildFallbackPath(
        srcAbs.x + srcDim.width / 2,
        srcAbs.y + srcDim.height / 2,
        tgtAbs.x + tgtDim.width / 2,
        tgtAbs.y + tgtDim.height / 2,
        data.connectorType
      );

    const bounds = parsePathBounds(path);
    if (bounds) {
      minX = Math.min(minX, bounds.minX);
      minY = Math.min(minY, bounds.minY);
      maxX = Math.max(maxX, bounds.maxX);
      maxY = Math.max(maxY, bounds.maxY);
    }

    const endpoints = getEndpointsFromPath(path) ?? {
      sx: srcAbs.x + srcDim.width / 2,
      sy: srcAbs.y + srcDim.height / 2,
      tx: tgtAbs.x + tgtDim.width / 2,
      ty: tgtAbs.y + tgtDim.height / 2,
      mx: (srcAbs.x + srcDim.width / 2 + tgtAbs.x + tgtDim.width / 2) / 2,
      my: (srcAbs.y + srcDim.height / 2 + tgtAbs.y + tgtDim.height / 2) / 2,
    };

    return { edge, data, path, endpoints };
  });

  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 800;
    maxY = 500;
  }

  const padding = 80;
  const originX = minX - padding;
  const originY = minY - padding;
  const worldWidth = Math.max(400, maxX - minX + padding * 2);
  const worldHeight = Math.max(300, maxY - minY + padding * 2);

  // 3. Sort nodes so boundaries are behind components
  const sortedNodeGeoms = [...nodeGeometries].sort((a, b) => {
    const ba = a.node.data.kind === 'boundary' ? 0 : 1;
    const bb = b.node.data.kind === 'boundary' ? 0 : 1;
    if (ba !== bb) return ba - bb;
    return (a.node.zIndex ?? 0) - (b.node.zIndex ?? 0);
  });

  // 4. Render boundary HTML (behind edges) & component/shape/text/sticky HTML (above edges)
  const boundaryHtml: string[] = [];
  const foregroundNodeHtml: string[] = [];

  for (const { node, x, y, width, height } of sortedNodeGeoms) {
    const d = node.data;
    const accent = d.color || '#38bdf8';
    const left = x - originX;
    const top = y - originY;
    const opacity = d.opacity ?? 1;
    const iconMarkup = extractNodeIconMarkup(node.id);

    if (d.kind === 'boundary') {
      const borderStyle = d.borderStyle || 'dashed';
      const borderWidth = borderStyle === 'none' ? 0 : d.borderWidth ?? 1.5;
      const bg =
        d.bgColor && d.bgColor !== ''
          ? d.bgColor
          : hexToRgba(accent, isDark ? 0.055 : 0.05);
      boundaryHtml.push(
        `<div class="arch-boundary" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;background:${escapeAttr(bg)};border:${borderWidth}px ${borderStyle} ${escapeAttr(hexToRgba(accent, isDark ? 0.55 : 0.6))};opacity:${opacity};">
          <div class="boundary-pill" style="background:${escapeAttr(hexToRgba(accent, isDark ? 0.2 : 0.14))};border-right:1px solid ${escapeAttr(hexToRgba(accent, 0.35))};border-bottom:1px solid ${escapeAttr(hexToRgba(accent, 0.35))};">
            ${iconMarkup ? `<span class="boundary-icon">${iconMarkup}</span>` : ''}
            <span class="boundary-label">${escapeHtml(d.label)}</span>
          </div>
          ${d.description ? `<div class="boundary-desc" style="color:${escapeAttr(hexToRgba(accent, 0.8))};">${escapeHtml(d.description)}</div>` : ''}
        </div>`
      );
      continue;
    }

    if (d.kind === 'shape') {
      const fill =
        d.bgColor && d.bgColor !== ''
          ? d.bgColor
          : hexToRgba(accent, isDark ? 0.14 : 0.12);
      const dash =
        d.borderStyle === 'dashed'
          ? '6 4'
          : d.borderStyle === 'dotted'
          ? '2 3'
          : undefined;
      const sw = d.borderStyle === 'none' ? 0 : d.borderWidth ?? 1.8;
      const isIconShape =
        d.shape === 'user' ||
        d.shape === 'mobile' ||
        d.shape === 'browser' ||
        d.shape === 'cart' ||
        d.shape === 'message';
      foregroundNodeHtml.push(
        `<div class="arch-shape${isIconShape ? ' is-user-shape' : ''}" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;opacity:${opacity};">
          ${renderShapeBackgroundSvg(d.shape ?? 'rectangle', accent, fill, dash, sw, isDark)}
          <span class="shape-label" style="font-size:${d.fontSize ?? 12.5}px;">${escapeHtml(d.label)}</span>
        </div>`
      );
      continue;
    }

    if (d.kind === 'text') {
      const justify =
        d.textAlign === 'center' ? 'center' : d.textAlign === 'right' ? 'flex-end' : 'flex-start';
      foregroundNodeHtml.push(
        `<div class="arch-text" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;opacity:${opacity};justify-content:${justify};text-align:${d.textAlign ?? 'left'};font-size:${d.fontSize ?? 18}px;color:${escapeAttr(d.color || (isDark ? '#f1f5f9' : '#0f172a'))};background:${escapeAttr(d.bgColor || 'transparent')};">${escapeHtml(d.label)}</div>`
      );
      continue;
    }

    if (d.kind === 'sticky') {
      const bg = d.bgColor || hexToRgba(accent, isDark ? 0.2 : 0.22);
      foregroundNodeHtml.push(
        `<div class="arch-sticky" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;opacity:${opacity};background:${escapeAttr(bg)};border:1.5px solid ${escapeAttr(hexToRgba(accent, 0.5))};">
          <div class="sticky-bar" style="background:${escapeAttr(accent)};"></div>
          <div class="sticky-body" style="font-size:${d.fontSize ?? 12.5}px;">${escapeHtml(d.description || d.label)}</div>
        </div>`
      );
      continue;
    }

    // Standard component node
    const borderStyle = d.borderStyle || 'solid';
    const borderWidth = borderStyle === 'none' ? 0 : d.borderWidth ?? 1.5;
    const bgAttr =
      d.bgColor && d.bgColor !== ''
        ? `background:${escapeAttr(d.bgColor)};`
        : '';
    const subtitle = d.subtitle || d.description || '';

    foregroundNodeHtml.push(
      `<div class="arch-node" style="left:${left}px;top:${top}px;width:${width}px;height:${height}px;${bgAttr}border:${borderWidth}px ${borderStyle} ${escapeAttr(hexToRgba(accent, isDark ? 0.42 : 0.48))};opacity:${opacity};">
        <div class="node-accent-bar" style="background:${escapeAttr(accent)};"></div>
        <div class="node-icon-box" style="background:${escapeAttr(hexToRgba(accent, isDark ? 0.16 : 0.12))};border:1px solid ${escapeAttr(hexToRgba(accent, isDark ? 0.3 : 0.24))};">
          ${iconMarkup}
        </div>
        <div class="node-text">
          <div class="node-title" style="font-size:${d.fontSize ?? 13}px;">${escapeHtml(d.label)}</div>
          ${subtitle ? `<div class="node-subtitle">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        ${d.badge ? `<span class="node-badge" style="background:${escapeAttr(accent)};">${escapeHtml(d.badge)}</span>` : ''}
      </div>`
    );
  }

  // 5. Render animated SVG edges + labels
  const globalSpeed = project.animation?.globalSpeed ?? 1;
  const initiallyPlaying = project.animation?.isPlaying ?? true;
  const defsHtml: string[] = [];
  const edgesSvgHtml: string[] = [];
  const labelsHtml: string[] = [];

  for (const { edge, data, path, endpoints } of edgeGeometries) {
    const color = data.color || '#38bdf8';
    const sw = data.strokeWidth ?? 2;
    const markerEndId = `arrow-end-${escapeAttr(edge.id)}`;
    const markerStartId = `arrow-start-${escapeAttr(edge.id)}`;
    const showEnd =
      data.showArrowhead && (data.direction === 'forward' || data.direction === 'bidirectional');
    const showStart =
      data.showArrowhead && (data.direction === 'reverse' || data.direction === 'bidirectional');

    defsHtml.push(
      `<marker id="${markerEndId}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7.5" markerHeight="7.5" orient="auto">
        <path d="M 1 1.5 L 10.5 6 L 1 10.5 L 3.2 6 Z" fill="${escapeAttr(color)}" />
      </marker>
      <marker id="${markerStartId}" viewBox="0 0 12 12" refX="2" refY="6" markerWidth="7.5" markerHeight="7.5" orient="auto">
        <path d="M 11 1.5 L 1.5 6 L 11 10.5 L 8.8 6 Z" fill="${escapeAttr(color)}" />
      </marker>`
    );

    const effSpeed = Math.max(0.15, (data.speed ?? 1) * globalSpeed);
    const durSec = estimateEdgeDurationSeconds(
      endpoints.sx,
      endpoints.sy,
      endpoints.tx,
      endpoints.ty,
      effSpeed
    );
    const baseDashDur = parseFloat(getDashAnimationDuration(data.speed ?? 1));
    const dashDur = getDashAnimationDuration(effSpeed);
    const packetSize = data.packetSize ?? Math.max(3.2, sw + 1.8);
    const dashClass =
      data.animated && data.dashed
        ? data.direction === 'reverse'
          ? 'edge-dash edge-dash-reverse'
          : 'edge-dash edge-dash-forward'
        : '';

    const fwdPackets =
      data.animated && (data.direction === 'forward' || data.direction === 'bidirectional')
        ? buildPacketMarkup({
            edgePath: path,
            packetStyle: data.packetStyle,
            packetCount: data.packetCount,
            packetSize,
            color,
            durationSec: durSec,
            reverse: false,
            speedAttr: data.speed ?? 1,
          })
        : '';

    const revPackets =
      data.animated && (data.direction === 'reverse' || data.direction === 'bidirectional')
        ? buildPacketMarkup({
            edgePath: path,
            packetStyle: data.packetStyle,
            packetCount:
              data.direction === 'bidirectional'
                ? Math.max(1, Math.min(3, data.packetCount))
                : data.packetCount,
            packetSize,
            color: data.direction === 'bidirectional' ? (isDark ? '#f8fafc' : '#0f172a') : color,
            durationSec: durSec,
            reverse: true,
            speedAttr: data.speed ?? 1,
          })
        : '';

    edgesSvgHtml.push(
      `<g class="edge-group" data-animated="${data.animated ? '1' : '0'}">
        ${data.animated ? `<path d="${escapeAttr(path)}" fill="none" stroke="${escapeAttr(color)}" stroke-width="${sw + 3.5}" stroke-opacity="0.11" stroke-linecap="round" />` : ''}
        ${data.dashed ? `<path d="${escapeAttr(path)}" fill="none" stroke="${escapeAttr(color)}" stroke-width="${Math.max(1, sw - 0.5)}" stroke-opacity="${(0.22 * (data.opacity ?? 1)).toFixed(2)}" stroke-linecap="round" />` : ''}
        <path d="${escapeAttr(path)}" fill="none" stroke="${escapeAttr(color)}" stroke-width="${sw}" stroke-opacity="${data.opacity ?? 1}" stroke-linecap="round"${data.dashed ? ' stroke-dasharray="7 5"' : ''}${showEnd ? ` marker-end="url(#${markerEndId})"` : ''}${showStart ? ` marker-start="url(#${markerStartId})"` : ''} class="${dashClass}" data-base-dash="${baseDashDur.toFixed(3)}" style="${data.animated && data.dashed ? `animation-duration:${dashDur};` : ''}" />
        ${fwdPackets}
        ${revPackets}
      </g>`
    );

    if (data.label) {
      // Try reading exact React Flow midpoint transform if present
      let lx = endpoints.mx;
      let ly = endpoints.my;
      const el = document.querySelector(
        `.react-flow__edge[data-id="${CSS.escape(edge.id)}"]`
      );
      if (el) {
        const bbox = (el.querySelector('path.react-flow__edge-path') as SVGPathElement | null);
        if (bbox && typeof bbox.getTotalLength === 'function') {
          try {
            const pt = bbox.getPointAtLength(bbox.getTotalLength() * 0.5);
            lx = pt.x;
            ly = pt.y;
          } catch {
            // keep midpoint fallback
          }
        }
      }
      labelsHtml.push(
        `<div class="edge-label${data.labelBg === false ? ' no-bg' : ''}" style="left:${lx - originX}px;top:${ly - originY}px;border-color:${escapeAttr(hexToRgba(color, 0.45))};">${escapeHtml(data.label)}</div>`
      );
    }
  }

  const title = escapeHtml(project.name || 'Architecture Diagram');
  const html = `<!doctype html>
<html lang="en" class="${isDark ? 'dark' : ''}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — Animated Architecture</title>
  <style>
    :root {
      --bg: #f1f5f9;
      --dot: #cbd5e1;
      --surface: #ffffff;
      --border: #cbd5e1;
      --text: #0f172a;
      --muted: #64748b;
      --node-bg: #ffffff;
      --label-bg: rgba(255,255,255,0.94);
      --shadow: 0 3px 12px rgba(15,23,42,0.08);
    }
    html.dark {
      --bg: #0b0f17;
      --dot: #243044;
      --surface: #111827;
      --border: #1f2937;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --node-bg: #131b2b;
      --label-bg: rgba(15,23,42,0.92);
      --shadow: 0 4px 16px rgba(0,0,0,0.34);
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
      background: var(--bg); color: var(--text);
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #viewport {
      width: 100%; height: 100%; overflow: hidden; position: relative; cursor: grab;
      background-image: radial-gradient(var(--dot) 1.3px, transparent 1.3px);
      background-size: 24px 24px;
    }
    #viewport.grabbing { cursor: grabbing; }
    #stage {
      position: absolute; top: 0; left: 0;
      width: ${worldWidth}px; height: ${worldHeight}px;
      transform-origin: 0 0;
    }
    #edges-svg {
      position: absolute; inset: 0; width: ${worldWidth}px; height: ${worldHeight}px;
      overflow: visible; pointer-events: none; z-index: 2;
    }
    .arch-boundary {
      position: absolute; border-radius: 16px; z-index: 1;
    }
    .boundary-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 10px; border-radius: 14px 0 12px 0;
    }
    .boundary-icon svg, .boundary-icon img { width: 14px; height: 14px; display: block; }
    .boundary-label { font-size: 11.5px; font-weight: 600; letter-spacing: 0.02em; }
    .boundary-desc {
      position: absolute; top: 6px; right: 12px; font-size: 10px; font-weight: 500;
      max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .arch-node {
      position: absolute; z-index: 4; display: flex; align-items: center; gap: 12px;
      padding: 8px 12px; border-radius: 12px; background: var(--node-bg);
      box-shadow: var(--shadow);
    }
    .node-accent-bar {
      position: absolute; left: 0; top: 10px; bottom: 10px; width: 3px; border-radius: 0 999px 999px 0;
    }
    .node-icon-box {
      width: 38px; height: 38px; border-radius: 8px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
    }
    .node-icon-box svg, .node-icon-box img { width: 22px; height: 22px; display: block; object-fit: contain; }
    .node-text { min-width: 0; flex: 1; }
    .node-title { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25; }
    .node-subtitle { font-size: 10.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
    .node-badge {
      position: absolute; top: -8px; right: 10px; padding: 1px 6px; border-radius: 999px;
      font-size: 9px; font-weight: 700; color: #0b0f17; text-transform: uppercase;
    }
    .arch-shape {
      position: absolute; z-index: 4; display: flex; align-items: center; justify-content: center; padding: 10px;
    }
    .arch-shape.is-user-shape {
      align-items: flex-end; padding: 4px 4px 6px;
    }
    .shape-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .shape-label { position: relative; z-index: 1; font-weight: 600; text-align: center; }
    .arch-text {
      position: absolute; z-index: 4; display: flex; align-items: center;
      padding: 4px 8px; font-weight: 600; white-space: pre-wrap;
    }
    .arch-sticky {
      position: absolute; z-index: 4; border-radius: 8px; padding: 12px;
      display: flex; flex-direction: column; box-shadow: 0 8px 20px rgba(0,0,0,0.22);
    }
    .sticky-bar { height: 4px; width: 40px; border-radius: 999px; margin-bottom: 8px; opacity: 0.78; }
    .sticky-body { flex: 1; white-space: pre-wrap; line-height: 1.45; overflow: hidden; }
    .edge-label {
      position: absolute; z-index: 5; transform: translate(-50%, -50%);
      padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 500;
      background: var(--label-bg); border: 1px solid var(--border); color: var(--text);
      white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,0.2); pointer-events: none;
    }
    .edge-label.no-bg { background: transparent; border: none; box-shadow: none; }
    @keyframes flowDashForward { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
    @keyframes flowDashReverse { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 24; } }
    .edge-dash-forward { animation: flowDashForward 0.85s linear infinite; }
    .edge-dash-reverse { animation: flowDashReverse 0.85s linear infinite; }
    body.paused .edge-dash { animation-play-state: paused !important; }
    #header {
      position: fixed; top: 14px; left: 16px; z-index: 20;
      display: flex; align-items: center; gap: 10px;
      padding: 7px 14px; border-radius: 12px;
      background: var(--surface); border: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(0,0,0,0.22); font-size: 12.5px; font-weight: 600;
    }
    .dot-live {
      width: 8px; height: 8px; border-radius: 999px; background: #10b981;
      box-shadow: 0 0 8px #10b981;
    }
    body.paused .dot-live { background: #f59e0b; box-shadow: none; }
    #controls {
      position: fixed; bottom: 16px; right: 16px; z-index: 20;
      display: flex; align-items: center; gap: 8px;
      padding: 7px 10px; border-radius: 12px;
      background: var(--surface); border: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(0,0,0,0.26); font-size: 12px;
    }
    #controls button {
      border: 1px solid var(--border); background: transparent; color: var(--text);
      border-radius: 8px; padding: 4px 10px; font-size: 11.5px; font-weight: 600;
      cursor: pointer; transition: background 0.15s;
    }
    #controls button:hover { background: rgba(56,189,248,0.16); border-color: #38bdf8; }
    #controls input[type="range"] { width: 84px; accent-color: #38bdf8; cursor: pointer; }
    #speed-label { min-width: 34px; text-align: right; font-variant-numeric: tabular-nums; color: var(--muted); font-size: 11px; }
  </style>
</head>
<body class="${initiallyPlaying ? '' : 'paused'}">
  <div id="header">
    <span class="dot-live"></span>
    <span>${title}</span>
  </div>

  <div id="viewport">
    <div id="stage">
      ${boundaryHtml.join('\n')}
      <svg id="edges-svg" viewBox="${originX} ${originY} ${worldWidth} ${worldHeight}">
        <defs>${defsHtml.join('\n')}</defs>
        ${edgesSvgHtml.join('\n')}
      </svg>
      ${foregroundNodeHtml.join('\n')}
      ${labelsHtml.join('\n')}
    </div>
  </div>

  <div id="controls">
    <button id="btn-play">${initiallyPlaying ? 'Pause' : 'Play'}</button>
    <input id="speed-range" type="range" min="0.25" max="3" step="0.25" value="${globalSpeed}" title="Animation speed" />
    <span id="speed-label">${globalSpeed}×</span>
    <button id="btn-zoom-out" title="Zoom out">−</button>
    <button id="btn-fit" title="Fit to screen">Fit</button>
    <button id="btn-zoom-in" title="Zoom in">+</button>
    <button id="btn-theme" title="Toggle dark/light theme">${isDark ? 'Light' : 'Dark'}</button>
  </div>

  <script>
    (function () {
      var worldW = ${worldWidth};
      var worldH = ${worldHeight};
      var viewport = document.getElementById('viewport');
      var stage = document.getElementById('stage');
      var svg = document.getElementById('edges-svg');
      var btnPlay = document.getElementById('btn-play');
      var speedRange = document.getElementById('speed-range');
      var speedLabel = document.getElementById('speed-label');
      var btnTheme = document.getElementById('btn-theme');

      var scale = 1, panX = 0, panY = 0;
      var dragging = false, startX = 0, startY = 0;
      var playing = ${initiallyPlaying ? 'true' : 'false'};
      var initialGlobalSpeed = ${globalSpeed};

      function applyTransform() {
        stage.style.transform = 'translate(' + panX + 'px,' + panY + 'px) scale(' + scale + ')';
        viewport.style.backgroundPosition = panX + 'px ' + panY + 'px';
        viewport.style.backgroundSize = (24 * scale) + 'px ' + (24 * scale) + 'px';
      }

      function fitView() {
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        scale = Math.max(0.15, Math.min(1.6, Math.min((vw - 48) / worldW, (vh - 64) / worldH)));
        panX = (vw - worldW * scale) / 2;
        panY = (vh - worldH * scale) / 2;
        applyTransform();
      }

      viewport.addEventListener('mousedown', function (e) {
        if (e.button !== 0 && e.button !== 1) return;
        dragging = true;
        startX = e.clientX - panX;
        startY = e.clientY - panY;
        viewport.classList.add('grabbing');
      });
      window.addEventListener('mousemove', function (e) {
        if (!dragging) return;
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        applyTransform();
      });
      window.addEventListener('mouseup', function () {
        dragging = false;
        viewport.classList.remove('grabbing');
      });
      viewport.addEventListener('wheel', function (e) {
        e.preventDefault();
        var rect = viewport.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        var factor = e.deltaY < 0 ? 1.1 : 0.9;
        var next = Math.max(0.12, Math.min(3.5, scale * factor));
        panX = mx - (mx - panX) * (next / scale);
        panY = my - (my - panY) * (next / scale);
        scale = next;
        applyTransform();
      }, { passive: false });

      function setPlaying(state) {
        playing = state;
        document.body.classList.toggle('paused', !playing);
        btnPlay.textContent = playing ? 'Pause' : 'Play';
        if (playing) {
          if (svg.unpauseAnimations) svg.unpauseAnimations();
        } else {
          if (svg.pauseAnimations) svg.pauseAnimations();
        }
      }

      btnPlay.addEventListener('click', function () { setPlaying(!playing); });
      window.addEventListener('keydown', function (e) {
        if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
        if (e.key === 'f' || e.key === 'F') { fitView(); }
      });

      speedRange.addEventListener('input', function () {
        var gSpeed = parseFloat(speedRange.value) || 1;
        speedLabel.textContent = (gSpeed % 1 === 0 ? gSpeed.toFixed(0) : gSpeed.toFixed(2)) + '×';
        var ratio = initialGlobalSpeed / gSpeed;
        document.querySelectorAll('.edge-dash').forEach(function (el) {
          var baseDash = parseFloat(el.getAttribute('data-base-dash') || '0.85');
          var eSpeed = 0.85 / baseDash;
          el.style.animationDuration = Math.max(0.18, Math.min(4.5, 0.85 / (eSpeed * gSpeed))).toFixed(2) + 's';
        });
        document.querySelectorAll('animateMotion[data-base-dur]').forEach(function (el) {
          var baseDur = parseFloat(el.getAttribute('data-base-dur') || '2');
          var slot = parseInt(el.getAttribute('data-slot') || '0', 10);
          var count = parseInt(el.getAttribute('data-count') || '1', 10);
          var nextDur = Math.max(0.35, Math.min(12, baseDur * ratio));
          el.setAttribute('dur', nextDur.toFixed(2) + 's');
          el.setAttribute('begin', (-((nextDur / count) * slot)).toFixed(2) + 's');
        });
      });

      document.getElementById('btn-zoom-in').addEventListener('click', function () {
        scale = Math.min(3.5, scale * 1.2); applyTransform();
      });
      document.getElementById('btn-zoom-out').addEventListener('click', function () {
        scale = Math.max(0.12, scale / 1.2); applyTransform();
      });
      document.getElementById('btn-fit').addEventListener('click', fitView);
      btnTheme.addEventListener('click', function () {
        var isDark = document.documentElement.classList.toggle('dark');
        btnTheme.textContent = isDark ? 'Light' : 'Dark';
      });

      if (!playing && svg.pauseAnimations) svg.pauseAnimations();
      window.addEventListener('resize', fitView);
      fitView();
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${sanitizeFilename(project.name)}-animated.html`);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
