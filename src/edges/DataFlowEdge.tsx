import React, { useMemo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';
import type { DataFlowEdge as DataFlowEdgeType } from '../types/architecture';
import { DEFAULT_EDGE_DATA, useStudioStore } from '../store/useStudioStore';
import {
  estimateEdgeDurationSeconds,
  getDashAnimationDuration,
  usePrefersReducedMotion,
} from '../animation/engine';
import { hexToRgba } from '../utils/colors';

function renderMovingPackets(params: {
  edgePath: string;
  packetStyle: string;
  packetCount: number;
  packetSize: number;
  color: string;
  durationSec: number;
  reverse?: boolean;
  keyPrefix: string;
}) {
  const { edgePath, packetStyle, packetCount, packetSize, color, durationSec, reverse, keyPrefix } =
    params;
  if (packetStyle === 'none' || packetCount <= 0) return null;

  const count = Math.max(1, Math.min(6, packetCount));
  const items: React.ReactNode[] = [];

  for (let i = 0; i < count; i++) {
    const beginOffset = -((durationSec / count) * i);
    const motionAttrs = reverse
      ? { keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' as const }
      : {};

    if (packetStyle === 'packets') {
      const w = packetSize * 2.8;
      const h = packetSize * 1.45;
      items.push(
        <g key={`${keyPrefix}-${i}-${durationSec.toFixed(1)}-${reverse ? 'r' : 'f'}`} style={{ pointerEvents: 'none' }}>
          <rect
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            rx={h / 2}
            fill={color}
            stroke="#ffffff"
            strokeWidth={0.8}
            strokeOpacity={0.75}
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          />
          <animateMotion
            dur={`${durationSec.toFixed(2)}s`}
            begin={`${beginOffset.toFixed(2)}s`}
            repeatCount="indefinite"
            rotate="auto"
            path={edgePath}
            {...motionAttrs}
          />
        </g>
      );
    } else if (packetStyle === 'pulse') {
      items.push(
        <g key={`${keyPrefix}-${i}-${durationSec.toFixed(1)}-${reverse ? 'r' : 'f'}`} style={{ pointerEvents: 'none' }}>
          <circle r={packetSize * 2.1} fill={color} opacity={0.28} />
          <circle r={packetSize * 1.05} fill={color} opacity={0.95} />
          <circle r={packetSize * 0.45} fill="#ffffff" />
          <animateMotion
            dur={`${durationSec.toFixed(2)}s`}
            begin={`${beginOffset.toFixed(2)}s`}
            repeatCount="indefinite"
            path={edgePath}
            {...motionAttrs}
          />
        </g>
      );
    } else {
      // Classic crisp glowing dots
      items.push(
        <g key={`${keyPrefix}-${i}-${durationSec.toFixed(1)}-${reverse ? 'r' : 'f'}`} style={{ pointerEvents: 'none' }}>
          <circle r={packetSize * 1.55} fill={color} opacity={0.26} />
          <circle
            r={packetSize}
            fill={color}
            stroke="#ffffff"
            strokeWidth={0.7}
            strokeOpacity={0.7}
          />
          <animateMotion
            dur={`${durationSec.toFixed(2)}s`}
            begin={`${beginOffset.toFixed(2)}s`}
            repeatCount="indefinite"
            path={edgePath}
            {...motionAttrs}
          />
        </g>
      );
    }
  }

  return items;
}

export const DataFlowEdge: React.FC<EdgeProps<DataFlowEdgeType>> = React.memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
  }) => {
    const isPlaying = useStudioStore((s) => s.isPlaying);
    const globalSpeed = useStudioStore((s) => s.globalSpeed);
    const respectReducedMotion = useStudioStore((s) => s.respectReducedMotion);
    const userOverrodeReducedMotion = useStudioStore((s) => s.userOverrodeReducedMotion);
    const theme = useStudioStore((s) => s.theme);
    const osReducedMotion = usePrefersReducedMotion();

    const edgeData = { ...DEFAULT_EDGE_DATA, ...(data ?? {}) };
    const color = edgeData.color || '#38bdf8';
    const strokeWidth = edgeData.strokeWidth ?? 2;
    const isDark = theme === 'dark';

    const shouldSuppressMotion =
      respectReducedMotion && osReducedMotion && !userOverrodeReducedMotion;
    const isAnimating = Boolean(isPlaying && edgeData.animated && !shouldSuppressMotion);

    const [edgePath, labelX, labelY] = useMemo(() => {
      if (edgeData.connectorType === 'straight') {
        return getStraightPath({ sourceX, sourceY, targetX, targetY });
      }
      if (edgeData.connectorType === 'bezier') {
        return getBezierPath({
          sourceX,
          sourceY,
          targetX,
          targetY,
          sourcePosition,
          targetPosition,
          curvature: 0.28,
        });
      }
      return getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
        borderRadius: 12,
      });
    }, [edgeData.connectorType, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition]);

    const effectiveSpeed = Math.max(0.15, (edgeData.speed ?? 1) * (globalSpeed ?? 1));
    const durationSec = estimateEdgeDurationSeconds(
      sourceX,
      sourceY,
      targetX,
      targetY,
      effectiveSpeed
    );
    const dashDuration = getDashAnimationDuration(effectiveSpeed);

    const markerEndId = `arrow-end-${id}`;
    const markerStartId = `arrow-start-${id}`;
    const showEndArrow =
      edgeData.showArrowhead &&
      (edgeData.direction === 'forward' || edgeData.direction === 'bidirectional');
    const showStartArrow =
      edgeData.showArrowhead &&
      (edgeData.direction === 'reverse' || edgeData.direction === 'bidirectional');

    const dashClass =
      isAnimating && edgeData.dashed
        ? edgeData.direction === 'reverse'
          ? 'edge-dash-animated-reverse'
          : 'edge-dash-animated-forward'
        : '';

    const packetSize = edgeData.packetSize ?? Math.max(3.2, strokeWidth + 1.8);
    const forwardPackets =
      isAnimating &&
      (edgeData.direction === 'forward' || edgeData.direction === 'bidirectional')
        ? renderMovingPackets({
            edgePath,
            packetStyle: edgeData.packetStyle,
            packetCount: edgeData.packetCount,
            packetSize,
            color,
            durationSec,
            reverse: false,
            keyPrefix: `${id}-fwd`,
          })
        : null;

    const reversePackets =
      isAnimating &&
      (edgeData.direction === 'reverse' || edgeData.direction === 'bidirectional')
        ? renderMovingPackets({
            edgePath,
            packetStyle: edgeData.packetStyle,
            packetCount:
              edgeData.direction === 'bidirectional'
                ? Math.max(1, Math.min(3, edgeData.packetCount))
                : edgeData.packetCount,
            packetSize,
            color:
              edgeData.direction === 'bidirectional'
                ? isDark
                  ? '#f8fafc'
                  : '#0f172a'
                : color,
            durationSec,
            reverse: true,
            keyPrefix: `${id}-rev`,
          })
        : null;

    return (
      <>
        {/* Per-edge SVG arrowhead markers tinted to the exact edge color */}
        <defs>
          <marker
            id={markerEndId}
            viewBox="0 0 12 12"
            refX="10"
            refY="6"
            markerWidth="7.5"
            markerHeight="7.5"
            orient="auto"
          >
            <path d="M 1 1.5 L 10.5 6 L 1 10.5 L 3.2 6 Z" fill={color} />
          </marker>
          <marker
            id={markerStartId}
            viewBox="0 0 12 12"
            refX="2"
            refY="6"
            markerWidth="7.5"
            markerHeight="7.5"
            orient="auto"
          >
            <path d="M 11 1.5 L 1.5 6 L 11 10.5 L 8.8 6 Z" fill={color} />
          </marker>
        </defs>

        {/* Soft halo when selected or animating */}
        {(selected || isAnimating) && (
          <path
            d={edgePath}
            fill="none"
            stroke={color}
            strokeWidth={selected ? strokeWidth + 6 : strokeWidth + 3.5}
            strokeOpacity={selected ? 0.24 : 0.1}
            strokeLinecap="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Base subtle solid rail under dashed line so path always reads cleanly */}
        {edgeData.dashed && (
          <path
            d={edgePath}
            fill="none"
            stroke={color}
            strokeWidth={Math.max(1, strokeWidth - 0.5)}
            strokeOpacity={0.22 * (edgeData.opacity ?? 1)}
            strokeLinecap="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Primary interactive edge path */}
        <BaseEdge
          id={id}
          path={edgePath}
          interactionWidth={22}
          markerEnd={showEndArrow ? `url(#${markerEndId})` : undefined}
          markerStart={showStartArrow ? `url(#${markerStartId})` : undefined}
          className={dashClass}
          style={{
            stroke: color,
            strokeWidth: selected ? strokeWidth + 0.8 : strokeWidth,
            strokeOpacity: edgeData.opacity ?? 1,
            strokeDasharray: edgeData.dashed ? '7 5' : undefined,
            strokeLinecap: 'round',
            animationDuration: isAnimating && edgeData.dashed ? dashDuration : undefined,
          }}
        />

        {/* Animated data packets travelling along the exact SVG path */}
        {forwardPackets}
        {reversePackets}

        {/* Optional midpoint label */}
        {edgeData.label && (
          <EdgeLabelRenderer>
            <div
              className="nodrag nopan pointer-events-auto cursor-pointer select-none px-2 py-0.5 rounded-full text-[10.5px] font-medium tracking-tight transition-all"
              style={{
                position: 'absolute',
                transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
                backgroundColor:
                  edgeData.labelBg === false
                    ? 'transparent'
                    : isDark
                    ? 'rgba(15, 23, 42, 0.92)'
                    : 'rgba(255, 255, 255, 0.94)',
                border:
                  edgeData.labelBg === false
                    ? 'none'
                    : `1px solid ${selected ? color : hexToRgba(color, 0.45)}`,
                color: isDark ? '#f1f5f9' : '#0f172a',
                boxShadow:
                  edgeData.labelBg === false
                    ? 'none'
                    : selected
                    ? `0 0 0 2px ${hexToRgba(color, 0.28)}`
                    : '0 2px 8px rgba(0,0,0,0.22)',
                maxWidth: 180,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {edgeData.label}
            </div>
          </EdgeLabelRenderer>
        )}
      </>
    );
  }
);

DataFlowEdge.displayName = 'DataFlowEdge';
