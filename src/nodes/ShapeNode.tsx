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
        case 'square':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <rect x="2" y="2" width="96" height="96" rx="2" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
        case 'circle':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <ellipse cx="50" cy="50" rx="48" ry="48" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
        case 'ellipse':
          return (
            <svg viewBox="0 0 120 76" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <ellipse cx="60" cy="38" rx="57" ry="35" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={strokeDash} />
            </svg>
          );
        case 'user':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin meet" className="absolute inset-0 w-full h-full pointer-events-none p-1">
              <circle cx="50" cy="24" r="16" fill={fill} stroke={stroke} strokeWidth={strokeWidth * 1.4} strokeDasharray={strokeDash} />
              <path
                d="M18 76 C18 54 32 45 50 45 C68 45 82 54 82 76 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth * 1.4}
                strokeDasharray={strokeDash}
                strokeLinejoin="round"
              />
            </svg>
          );
        case 'mobile':
          return (
            <svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMin meet" className="absolute inset-0 w-full h-full pointer-events-none p-1">
              <rect x="18" y="4" width="44" height="72" rx="7" fill={fill} stroke={stroke} strokeWidth={strokeWidth * 1.4} strokeDasharray={strokeDash} />
              <line x1="33" y1="11" x2="47" y2="11" stroke={stroke} strokeWidth={strokeWidth * 1.2} strokeLinecap="round" />
              <rect x="23" y="16" width="34" height="48" rx="2" fill="none" stroke={stroke} strokeWidth={strokeWidth * 0.9} opacity="0.55" />
              <circle cx="40" cy="70" r="2.2" fill={stroke} />
            </svg>
          );
        case 'browser':
          return (
            <svg viewBox="0 0 120 96" preserveAspectRatio="xMidYMin meet" className="absolute inset-0 w-full h-full pointer-events-none p-1">
              <rect x="6" y="4" width="108" height="68" rx="7" fill={fill} stroke={stroke} strokeWidth={strokeWidth * 1.4} strokeDasharray={strokeDash} />
              <line x1="6" y1="20" x2="114" y2="20" stroke={stroke} strokeWidth={strokeWidth * 1.2} />
              <circle cx="17" cy="12" r="2.4" fill={stroke} opacity="0.85" />
              <circle cx="26" cy="12" r="2.4" fill={stroke} opacity="0.65" />
              <circle cx="35" cy="12" r="2.4" fill={stroke} opacity="0.45" />
              <rect x="44" y="8.5" width="60" height="7" rx="3.5" fill="none" stroke={stroke} strokeWidth={strokeWidth * 0.85} opacity="0.65" />
              <line x1="18" y1="34" x2="66" y2="34" stroke={stroke} strokeWidth={strokeWidth * 1.1} strokeLinecap="round" opacity="0.5" />
              <line x1="18" y1="45" x2="102" y2="45" stroke={stroke} strokeWidth={strokeWidth * 0.95} strokeLinecap="round" opacity="0.35" />
              <line x1="18" y1="55" x2="88" y2="55" stroke={stroke} strokeWidth={strokeWidth * 0.95} strokeLinecap="round" opacity="0.35" />
            </svg>
          );
        case 'cart':
          return (
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMin meet" className="absolute inset-0 w-full h-full pointer-events-none p-1">
              <path
                d="M12 16 H23 L31 58 H74 L83 28 H26"
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth * 1.6}
                strokeDasharray={strokeDash}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="38" cy="70" r="6" fill={fill} stroke={stroke} strokeWidth={strokeWidth * 1.5} />
              <circle cx="69" cy="70" r="6" fill={fill} stroke={stroke} strokeWidth={strokeWidth * 1.5} />
            </svg>
          );
        case 'message':
          return (
            <svg viewBox="0 0 110 100" preserveAspectRatio="xMidYMin meet" className="absolute inset-0 w-full h-full pointer-events-none p-1">
              <path
                d="M14 14 H96 A8 8 0 0 1 104 22 V56 A8 8 0 0 1 96 64 H44 L24 79 V64 H14 A8 8 0 0 1 6 56 V22 A8 8 0 0 1 14 14 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth * 1.5}
                strokeDasharray={strokeDash}
                strokeLinejoin="round"
              />
              <circle cx="38" cy="39" r="4.5" fill={stroke} />
              <circle cx="55" cy="39" r="4.5" fill={stroke} />
              <circle cx="72" cy="39" r="4.5" fill={stroke} />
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
        className={`relative w-full h-full flex justify-center select-none ${
          shape === 'user' ||
          shape === 'mobile' ||
          shape === 'browser' ||
          shape === 'cart' ||
          shape === 'message'
            ? 'items-end pb-1.5 px-1'
            : 'items-center p-3'
        }`}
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
