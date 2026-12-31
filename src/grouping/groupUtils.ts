import type { AlignmentGuide, ArchitectureNode } from '../types/architecture';
import { createId } from '../utils/id';

export function getNodeDimensions(node: ArchitectureNode): { width: number; height: number } {
  const width =
    node.measured?.width ??
    (typeof node.style?.width === 'number' ? node.style.width : undefined) ??
    node.width ??
    node.data.width ??
    (node.data.kind === 'boundary' ? 380 : node.data.kind === 'text' ? 160 : 196);

  const height =
    node.measured?.height ??
    (typeof node.style?.height === 'number' ? node.style.height : undefined) ??
    node.height ??
    node.data.height ??
    (node.data.kind === 'boundary' ? 260 : node.data.kind === 'text' ? 40 : 70);

  return { width, height };
}

export function getAbsolutePosition(
  node: ArchitectureNode,
  nodeMap: Map<string, ArchitectureNode>
): { x: number; y: number } {
  let x = node.position.x;
  let y = node.position.y;
  let currentParentId = node.parentId;
  const visited = new Set<string>([node.id]);

  while (currentParentId && !visited.has(currentParentId)) {
    visited.add(currentParentId);
    const parent = nodeMap.get(currentParentId);
    if (!parent) break;
    x += parent.position.x;
    y += parent.position.y;
    currentParentId = parent.parentId;
  }
  return { x, y };
}

/**
 * Ensures parent nodes appear before their children in the array (React Flow requirement).
 */
export function sortNodesForParenting(nodes: ArchitectureNode[]): ArchitectureNode[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const depthCache = new Map<string, number>();

  function getDepth(node: ArchitectureNode, seen = new Set<string>()): number {
    if (depthCache.has(node.id)) return depthCache.get(node.id)!;
    if (!node.parentId || seen.has(node.id)) {
      depthCache.set(node.id, 0);
      return 0;
    }
    seen.add(node.id);
    const parent = nodeMap.get(node.parentId);
    const depth = parent ? 1 + getDepth(parent, seen) : 0;
    depthCache.set(node.id, depth);
    return depth;
  }

  return [...nodes].sort((a, b) => {
    const da = getDepth(a);
    const db = getDepth(b);
    if (da !== db) return da - db;
    // Keep boundaries behind normal nodes at the same depth
    const ba = a.data.kind === 'boundary' ? 0 : 1;
    const bb = b.data.kind === 'boundary' ? 0 : 1;
    if (ba !== bb) return ba - bb;
    return (a.zIndex ?? 0) - (b.zIndex ?? 0);
  });
}

/**
 * Creates a new boundary container wrapping the selected nodes.
 */
export function groupSelectedNodes(
  nodes: ArchitectureNode[],
  selectedIds: string[],
  label = 'Group Boundary',
  color = '#6366f1'
): { nodes: ArchitectureNode[]; groupId: string | null } {
  const selectedSet = new Set(selectedIds);
  const targets = nodes.filter((n) => selectedSet.has(n.id));
  if (targets.length === 0) return { nodes, groupId: null };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Only group top-level nodes among the selection to avoid breaking nested subtrees
  const topLevelTargets = targets.filter((n) => !n.parentId || !selectedSet.has(n.parentId));
  if (topLevelTargets.length === 0) return { nodes, groupId: null };

  const sharedParentId = topLevelTargets.every((n) => n.parentId === topLevelTargets[0].parentId)
    ? topLevelTargets[0].parentId
    : undefined;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of topLevelTargets) {
    const abs = getAbsolutePosition(node, nodeMap);
    const dim = getNodeDimensions(node);
    minX = Math.min(minX, abs.x);
    minY = Math.min(minY, abs.y);
    maxX = Math.max(maxX, abs.x + dim.width);
    maxY = Math.max(maxY, abs.y + dim.height);
  }

  const paddingX = 36;
  const paddingTop = 52;
  const paddingBottom = 36;

  const groupAbsX = minX - paddingX;
  const groupAbsY = minY - paddingTop;
  const groupWidth = Math.max(220, maxX - minX + paddingX * 2);
  const groupHeight = Math.max(150, maxY - minY + paddingTop + paddingBottom);

  const sharedParentAbs =
    sharedParentId && nodeMap.has(sharedParentId)
      ? getAbsolutePosition(nodeMap.get(sharedParentId)!, nodeMap)
      : { x: 0, y: 0 };

  const groupId = createId('group');
  const groupNode: ArchitectureNode = {
    id: groupId,
    type: 'boundaryNode',
    position: {
      x: groupAbsX - sharedParentAbs.x,
      y: groupAbsY - sharedParentAbs.y,
    },
    parentId: sharedParentId,
    extent: undefined,
    style: { width: groupWidth, height: groupHeight },
    width: groupWidth,
    height: groupHeight,
    zIndex: -10,
    selected: true,
    data: {
      label,
      description: 'Container boundary group',
      symbolId: 'boundary-group',
      kind: 'boundary',
      icon: 'Box',
      color,
      bgColor: '',
      borderStyle: 'dashed',
      borderWidth: 1.5,
      boundaryTag: 'GROUP',
      width: groupWidth,
      height: groupHeight,
    },
  };

  const topLevelIds = new Set(topLevelTargets.map((n) => n.id));
  const updatedNodes = nodes.map((n) => {
    if (!topLevelIds.has(n.id)) return { ...n, selected: false };
    const abs = getAbsolutePosition(n, nodeMap);
    return {
      ...n,
      parentId: groupId,
      position: {
        x: abs.x - groupAbsX,
        y: abs.y - groupAbsY,
      },
      selected: false,
    };
  });

  return {
    nodes: sortNodesForParenting([...updatedNodes, groupNode]),
    groupId,
  };
}

/**
 * Ungroups a boundary node, promoting its direct children to its parent (or canvas root).
 */
export function ungroupNodes(nodes: ArchitectureNode[], targetIds: string[]): ArchitectureNode[] {
  const targetSet = new Set(targetIds);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const boundariesToRemove = nodes.filter(
    (n) => targetSet.has(n.id) && n.data.kind === 'boundary'
  );
  if (boundariesToRemove.length === 0) return nodes;

  const removeIds = new Set(boundariesToRemove.map((b) => b.id));

  const nextNodes = nodes
    .filter((n) => !removeIds.has(n.id))
    .map((n) => {
      if (!n.parentId || !removeIds.has(n.parentId)) return n;
      const parent = nodeMap.get(n.parentId);
      const abs = getAbsolutePosition(n, nodeMap);
      const grandParent = parent?.parentId ? nodeMap.get(parent.parentId) : undefined;
      const grandParentAbs = grandParent ? getAbsolutePosition(grandParent, nodeMap) : { x: 0, y: 0 };

      return {
        ...n,
        parentId: parent?.parentId,
        position: {
          x: abs.x - grandParentAbs.x,
          y: abs.y - grandParentAbs.y,
        },
        selected: true,
      };
    });

  return sortNodesForParenting(nextNodes);
}

/**
 * After dragging a non-boundary node (or nested boundary), automatically reparents it
 * into the smallest boundary container that encloses its center, or detaches it to root.
 */
export function autoReparentNode(
  nodes: ArchitectureNode[],
  draggedNodeId: string
): ArchitectureNode[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const dragged = nodeMap.get(draggedNodeId);
  if (!dragged || dragged.data.locked) return nodes;

  // Prevent cycles: collect all descendants of dragged
  const descendants = new Set<string>([draggedNodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of nodes) {
      if (n.parentId && descendants.has(n.parentId) && !descendants.has(n.id)) {
        descendants.add(n.id);
        changed = true;
      }
    }
  }

  const draggedAbs = getAbsolutePosition(dragged, nodeMap);
  const draggedDim = getNodeDimensions(dragged);
  const centerX = draggedAbs.x + draggedDim.width / 2;
  const centerY = draggedAbs.y + draggedDim.height / 2;

  let bestBoundary: ArchitectureNode | undefined;
  let bestArea = Infinity;

  for (const candidate of nodes) {
    if (candidate.data.kind !== 'boundary') continue;
    if (descendants.has(candidate.id)) continue;

    const bAbs = getAbsolutePosition(candidate, nodeMap);
    const bDim = getNodeDimensions(candidate);

    if (
      centerX >= bAbs.x &&
      centerX <= bAbs.x + bDim.width &&
      centerY >= bAbs.y &&
      centerY <= bAbs.y + bDim.height
    ) {
      const area = bDim.width * bDim.height;
      if (area < bestArea) {
        bestArea = area;
        bestBoundary = candidate;
      }
    }
  }

  const nextParentId = bestBoundary?.id;
  if (nextParentId === dragged.parentId) return nodes;

  const newParentAbs = bestBoundary ? getAbsolutePosition(bestBoundary, nodeMap) : { x: 0, y: 0 };

  const updated = nodes.map((n) => {
    if (n.id !== draggedNodeId) return n;
    return {
      ...n,
      parentId: nextParentId,
      position: {
        x: Math.round(draggedAbs.x - newParentAbs.x),
        y: Math.round(draggedAbs.y - newParentAbs.y),
      },
    };
  });

  return sortNodesForParenting(updated);
}

/**
 * Computes smart vertical and horizontal alignment guides while dragging a node.
 */
export function computeAlignmentGuides(
  draggedNode: ArchitectureNode,
  allNodes: ArchitectureNode[],
  threshold = 6
): { guides: AlignmentGuide[]; snapX?: number; snapY?: number } {
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));
  const draggedAbs = getAbsolutePosition(draggedNode, nodeMap);
  const dDim = getNodeDimensions(draggedNode);

  const dLeft = draggedAbs.x;
  const dRight = draggedAbs.x + dDim.width;
  const dCenterX = draggedAbs.x + dDim.width / 2;
  const dTop = draggedAbs.y;
  const dBottom = draggedAbs.y + dDim.height;
  const dCenterY = draggedAbs.y + dDim.height / 2;

  let bestDx = threshold + 1;
  let bestDy = threshold + 1;
  let guideX: number | undefined;
  let guideY: number | undefined;
  let snapAbsX: number | undefined;
  let snapAbsY: number | undefined;

  for (const other of allNodes) {
    if (other.id === draggedNode.id || other.selected) continue;
    const oAbs = getAbsolutePosition(other, nodeMap);
    const oDim = getNodeDimensions(other);

    const oXs = [oAbs.x, oAbs.x + oDim.width / 2, oAbs.x + oDim.width];
    const dXs = [
      { val: dLeft, offset: 0 },
      { val: dCenterX, offset: dDim.width / 2 },
      { val: dRight, offset: dDim.width },
    ];

    for (const oX of oXs) {
      for (const dX of dXs) {
        const diff = Math.abs(oX - dX.val);
        if (diff < bestDx) {
          bestDx = diff;
          guideX = oX;
          snapAbsX = oX - dX.offset;
        }
      }
    }

    const oYs = [oAbs.y, oAbs.y + oDim.height / 2, oAbs.y + oDim.height];
    const dYs = [
      { val: dTop, offset: 0 },
      { val: dCenterY, offset: dDim.height / 2 },
      { val: dBottom, offset: dDim.height },
    ];

    for (const oY of oYs) {
      for (const dY of dYs) {
        const diff = Math.abs(oY - dY.val);
        if (diff < bestDy) {
          bestDy = diff;
          guideY = oY;
          snapAbsY = oY - dY.offset;
        }
      }
    }
  }

  const guides: AlignmentGuide[] = [];
  if (guideX !== undefined && bestDx <= threshold) {
    guides.push({ orientation: 'vertical', position: guideX });
  }
  if (guideY !== undefined && bestDy <= threshold) {
    guides.push({ orientation: 'horizontal', position: guideY });
  }

  const parentAbs =
    draggedNode.parentId && nodeMap.has(draggedNode.parentId)
      ? getAbsolutePosition(nodeMap.get(draggedNode.parentId)!, nodeMap)
      : { x: 0, y: 0 };

  return {
    guides,
    snapX: snapAbsX !== undefined && bestDx <= threshold ? snapAbsX - parentAbs.x : undefined,
    snapY: snapAbsY !== undefined && bestDy <= threshold ? snapAbsY - parentAbs.y : undefined,
  };
}
