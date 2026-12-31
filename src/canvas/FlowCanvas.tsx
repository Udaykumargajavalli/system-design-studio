import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  SelectionMode,
  useReactFlow,
  type OnConnectStart,
  type OnNodeDrag,
  type ReactFlowInstance,
} from '@xyflow/react';
import type {
  ArchitectureNode as ArchNodeType,
  DataFlowEdge as DataFlowEdgeType,
  SymbolDefinition,
} from '../types/architecture';
import { ArchitectureNode } from '../nodes/ArchitectureNode';
import { BoundaryNode } from '../nodes/BoundaryNode';
import { ShapeNode } from '../nodes/ShapeNode';
import { TextNode } from '../nodes/TextNode';
import { StickyNoteNode } from '../nodes/StickyNoteNode';
import { DataFlowEdge } from '../edges/DataFlowEdge';
import { AlignmentGuides } from './AlignmentGuides';
import { ContextMenu } from './ContextMenu';
import { useStudioStore } from '../store/useStudioStore';
import { computeAlignmentGuides } from '../grouping/groupUtils';
import { usePrefersReducedMotion } from '../animation/engine';

interface FlowCanvasProps {
  onRegisterFitView: (fn: () => void) => void;
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({ onRegisterFitView }) => {
  const reactFlow = useReactFlow<ArchNodeType, DataFlowEdgeType>();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const projectId = useStudioStore((s) => s.projectId);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);
  const theme = useStudioStore((s) => s.theme);
  const showMinimap = useStudioStore((s) => s.showMinimap);
  const showGuides = useStudioStore((s) => s.showGuides);
  const showGrid = useStudioStore((s) => s.showGrid);
  const snapToGrid = useStudioStore((s) => s.snapToGrid);
  const gridSize = useStudioStore((s) => s.gridSize);
  const alignmentGuides = useStudioStore((s) => s.alignmentGuides);
  const respectReducedMotion = useStudioStore((s) => s.respectReducedMotion);
  const userOverrodeReducedMotion = useStudioStore((s) => s.userOverrodeReducedMotion);

  const onNodesChange = useStudioStore((s) => s.onNodesChange);
  const onEdgesChange = useStudioStore((s) => s.onEdgesChange);
  const onConnect = useStudioStore((s) => s.onConnect);
  const setViewport = useStudioStore((s) => s.setViewport);
  const addNodeFromSymbol = useStudioStore((s) => s.addNodeFromSymbol);
  const setAlignmentGuides = useStudioStore((s) => s.setAlignmentGuides);
  const pushHistory = useStudioStore((s) => s.pushHistory);
  const reparentAfterDrag = useStudioStore((s) => s.reparentAfterDrag);
  const setContextMenu = useStudioStore((s) => s.setContextMenu);

  const osReducedMotion = usePrefersReducedMotion();

  const nodeTypes = useMemo(
    () => ({
      architectureNode: ArchitectureNode,
      boundaryNode: BoundaryNode,
      shapeNode: ShapeNode,
      textNode: TextNode,
      stickyNode: StickyNoteNode,
    }),
    []
  );

  const edgeTypes = useMemo(
    () => ({
      dataFlow: DataFlowEdge,
    }),
    []
  );

  const handleFitView = useCallback(() => {
    reactFlow.fitView({ padding: 0.16, duration: 300 });
  }, [reactFlow]);

  useEffect(() => {
    onRegisterFitView(handleFitView);
  }, [handleFitView, onRegisterFitView]);

  // Drag & drop from left symbol library onto canvas
  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData('application/sds-symbol');
      if (!raw) return;

      try {
        const symbol = JSON.parse(raw) as SymbolDefinition;
        const position = reactFlow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        addNodeFromSymbol(symbol, position);
      } catch (err) {
        console.warn('Invalid dropped symbol:', err);
      }
    },
    [reactFlow, addNodeFromSymbol]
  );

  // Record undo snapshot when drag starts
  const handleNodeDragStart: OnNodeDrag<ArchNodeType> = useCallback(() => {
    pushHistory();
  }, [pushHistory]);

  // Smart alignment guides while dragging
  const handleNodeDrag: OnNodeDrag<ArchNodeType> = useCallback(
    (_event, node) => {
      if (!showGuides) return;
      const { guides } = computeAlignmentGuides(node, useStudioStore.getState().nodes, 6);
      setAlignmentGuides(guides);
    },
    [showGuides, setAlignmentGuides]
  );

  // Auto-reparent node inside/outside boundaries after drag ends
  const handleNodeDragStop: OnNodeDrag<ArchNodeType> = useCallback(
    (_event, node) => {
      setAlignmentGuides([]);
      reparentAfterDrag(node.id);
    },
    [reparentAfterDrag, setAlignmentGuides]
  );

  const handleConnectStart: OnConnectStart = useCallback(() => {
    setIsConnecting(true);
  }, []);

  const handleConnectEnd = useCallback(() => {
    setIsConnecting(false);
  }, []);

  // Context menu handlers
  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: ArchNodeType) => {
      event.preventDefault();
      const canvasPos = reactFlow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      if (!node.selected) {
        onNodesChange(
          useStudioStore.getState().nodes.map((n) => ({
            id: n.id,
            type: 'select',
            selected: n.id === node.id,
          }))
        );
      }
      setContextMenu({
        type: 'node',
        x: event.clientX,
        y: event.clientY,
        canvasX: canvasPos.x,
        canvasY: canvasPos.y,
        targetId: node.id,
      });
    },
    [reactFlow, onNodesChange, setContextMenu]
  );

  const handleEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: DataFlowEdgeType) => {
      event.preventDefault();
      const canvasPos = reactFlow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setContextMenu({
        type: 'edge',
        x: event.clientX,
        y: event.clientY,
        canvasX: canvasPos.x,
        canvasY: canvasPos.y,
        targetId: edge.id,
      });
    },
    [reactFlow, setContextMenu]
  );

  const handlePaneContextMenu = useCallback(
    (event: React.MouseEvent | MouseEvent) => {
      event.preventDefault();
      const canvasPos = reactFlow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setContextMenu({
        type: 'pane',
        x: event.clientX,
        y: event.clientY,
        canvasX: canvasPos.x,
        canvasY: canvasPos.y,
      });
    },
    [reactFlow, setContextMenu]
  );

  const isDark = theme === 'dark';

  const onInit = useCallback(
    (instance: ReactFlowInstance<ArchNodeType, DataFlowEdgeType>) => {
      const vp = useStudioStore.getState().viewport;
      if (vp && (vp.x !== 0 || vp.y !== 0 || vp.zoom !== 1)) {
        instance.setViewport(vp);
      }
    },
    []
  );

  // Sync canvas viewport whenever the user switches to a different project or creates a new one
  const prevProjectIdRef = useRef<string>(projectId);
  useEffect(() => {
    if (prevProjectIdRef.current === projectId) return;
    prevProjectIdRef.current = projectId;
    const vp = useStudioStore.getState().viewport;
    reactFlow.setViewport(vp ?? { x: 0, y: 0, zoom: 1 }, { duration: 180 });
  }, [projectId, reactFlow]);

  return (
    <div
      ref={wrapperRef}
      className={`relative flex-1 h-full overflow-hidden ${isConnecting ? 'is-connecting' : ''} ${
        respectReducedMotion && osReducedMotion && !userOverrodeReducedMotion
          ? 'respect-reduced-motion'
          : ''
      }`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow<ArchNodeType, DataFlowEdgeType>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={onInit}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onConnectStart={handleConnectStart}
        onConnectEnd={handleConnectEnd}
        onNodeDragStart={handleNodeDragStart}
        onNodeDrag={handleNodeDrag}
        onNodeDragStop={handleNodeDragStop}
        onNodeContextMenu={handleNodeContextMenu}
        onEdgeContextMenu={handleEdgeContextMenu}
        onPaneContextMenu={handlePaneContextMenu}
        onPaneClick={() => setContextMenu(null)}
        onMoveEnd={(_e, vp) => setViewport(vp)}
        connectionMode={ConnectionMode.Loose}
        snapToGrid={snapToGrid}
        snapGrid={[gridSize, gridSize]}
        selectionOnDrag
        selectionMode={SelectionMode.Partial}
        panOnDrag={[1, 2]}
        panOnScroll
        zoomOnPinch
        minZoom={0.1}
        maxZoom={3}
        deleteKeyCode={null}
        multiSelectionKeyCode={['Shift', 'Meta', 'Control']}
        colorMode={theme}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: 'dataFlow',
        }}
        style={{ backgroundColor: isDark ? '#0b0f17' : '#f1f5f9' }}
      >
        {showGrid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={gridSize * 1.5}
            size={1.4}
            color={isDark ? '#253248' : '#cbd5e1'}
          />
        )}

        <Controls position="bottom-left" showInteractive={false} />

        {showMinimap && (
          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            nodeStrokeWidth={2}
            nodeColor={(n) =>
              typeof n.data?.color === 'string'
                ? n.data.color
                : isDark
                ? '#38bdf8'
                : '#3b82f6'
            }
            maskColor={isDark ? 'rgba(11, 15, 23, 0.72)' : 'rgba(241, 245, 249, 0.75)'}
            style={{ width: 176, height: 118 }}
          />
        )}
      </ReactFlow>

      {/* Alignment guides overlay */}
      <AlignmentGuides guides={alignmentGuides} />

      {/* Minimal non-intrusive empty canvas hint */}
      {nodes.length === 0 && (
        <div className="canvas-overlay-ui pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="text-center select-none opacity-65">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Blank Architecture Canvas
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Drag components from the left library to begin · Drag between handles to animate data flow
            </div>
          </div>
        </div>
      )}

      {/* Right-click context menu */}
      <ContextMenu onFitView={handleFitView} />
    </div>
  );
};
