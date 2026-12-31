import React, { useEffect, useRef, useState } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Lock } from 'lucide-react';
import type { ArchitectureNode as ArchNodeType } from '../types/architecture';
import { NodeHandles } from './NodeHandles';
import { useStudioStore } from '../store/useStudioStore';
import { hexToRgba } from '../utils/colors';

export const ShapeNode: React.FC<NodeProps<ArchNodeType>> = React.memo(
  ({ id, data, selected }) => {
    const updateNodeData = useStudioStore((s) => s.updateNodeData);
    const updateNodeDimensions = useStudioStore((s) => s.updateNodeDimensions);
    const setNodeEditing = useStudioStore((s) => s.setNodeEditing);
    const theme = useStudioStore((s) => s.theme);

    const [draft, setDraft] = useState(data.label);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      setDraft(data.label);
    }, [data.label]);

    useEffect(() => {
      if (data.isEditing && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, [data.isEditing]);

    const commitRename = () => {
      const next = draft.trim() || data.label;
      if (next !== data.label) updateNodeData(id, { label: next });
      setNodeEditing(id, false);
    };

    const isDark = theme === 'dark';
    const accent = data.color || '#94a3b8';
    const fill =
      data.bgColor && data.bgColor !== ''
        ? data.bgColor
        : hexToRgba(accent, isDark ? 0.14 : 0.12);
    const strokeDash =
      data.borderStyle === 'dashed'
        ? '6 4'
        : data.borderStyle === 'dotted'
        ? '2 3'
        : undefined;
    const strokeWidth = data.borderStyle === 'none' ? 0 : data.borderWidth ?? 1.8;
    const shape = data.shape ?? 'rectangle';

    const renderShapeSvg = () => {
      const stroke = selected ? accent : hexToRgba(accent, 0.85);
      switch (shape) {
        case 'circle':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <ellipse cx="50" cy="50" rx="48" ry="48" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
        case 'diamond':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <polygon points="50,2 98,50 50,98 2,50" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} strokeLinejoin="round" />
            </svg>
          );
        case 'cylinder':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <path d="M4,18 L4,82 A46,14 0 0,0 96,82 L96,18 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
              <ellipse cx="50" cy="18" rx="46" ry="14" fill={hexToRgba(accent, isDark ? 0.24 : 0.2)} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
        case 'cloud':
          return (
            <svg viewBox="0 0 120 80" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <path
                d="M28,68 H94 C106,68 115,60 115,49 C115,39 107,31 97,30 C94,15 80,6 64,6 C48,6 35,16 32,31 C18,32 7,41 7,51 C7,61 16,68 28,68 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDash}
                strokeLinejoin="round"
              />
            </svg>
          );
        case 'arrow':
          return (
            <svg viewBox="0 0 140 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <polygon
                points="2,18 96,18 96,4 138,30 96,56 96,42 2,42"
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDash}
                strokeLinejoin="round"
              />
            </svg>
          );
        default:
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <rect x="2" y="2" width="96" height="96" rx="8" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
      }
    };

    return (
      <div
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!data.locked) setNodeEditing(id, true);
        }}
        className="relative w-full h-full flex items-center justify-center p-3 select-none"
        style={{
          opacity: data.opacity ?? 1,
          filter: selected ? `drop-shadow(0 0 6px ${hexToRgba(accent, 0.45)})` : undefined,
        }}
      >
        <NodeResizer
          isVisible={Boolean(selected && !data.locked)}
          minWidth={56}
          minHeight={42}
          onResizeEnd={(_e, params) => {
            updateNodeDimensions(id, params.width, params.height);
          }}
        />

        {renderShapeSvg()}

        <div className="relative z-10 text-center max-w-full px-2">
          {data.isEditing ? (
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') {
                  setDraft(data.label);
                  setNodeEditing(id, false);
                }
                e.stopPropagation();
              }}
              className="w-full text-center px-1 py-0.5 rounded bg-slate-950/60 border border-sky-400/70 outline-none text-[12px] font-semibold text-slate-900 dark:text-slate-100"
            />
          ) : (
            <span
              className="font-semibold break-words leading-tight"
              style={{
                fontSize: data.fontSize ?? 12.5,
                color: isDark ? '#f1f5f9' : '#0f172a',
              }}
            >
              {data.label}
            </span>
          )}
        </div>

        {data.locked && (
          <div className="absolute top-1 right-1 p-0.5 rounded bg-slate-800/70 text-slate-300 z-10">
            <Lock size={10} />
          </div>
        )}

        <NodeHandles />
      </div>
    );
  }
);

ShapeNode.displayName = 'ShapeNode';
