import React, { useEffect, useRef, useState } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Lock } from 'lucide-react';
import type { ArchitectureNode as ArchNodeType } from '../types/architecture';
import { SymbolIcon } from '../symbols/iconRenderer';
import { NodeHandles } from './NodeHandles';
import { useStudioStore } from '../store/useStudioStore';
import { hexToRgba } from '../utils/colors';

export const BoundaryNode: React.FC<NodeProps<ArchNodeType>> = React.memo(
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
    const accent = data.color || '#6366f1';
    const borderStyle = data.borderStyle || 'dashed';
    const borderWidth = borderStyle === 'none' ? 0 : data.borderWidth ?? 1.5;

    const bgColor =
      data.bgColor && data.bgColor !== ''
        ? data.bgColor
        : hexToRgba(accent, isDark ? 0.055 : 0.05);

    return (
      <div
        className="relative w-full h-full rounded-2xl transition-shadow duration-150"
        style={{
          backgroundColor: bgColor,
          borderStyle,
          borderWidth,
          borderColor: selected ? accent : hexToRgba(accent, isDark ? 0.55 : 0.6),
          opacity: data.opacity ?? 1,
          boxShadow: selected ? `0 0 0 2px ${hexToRgba(accent, 0.25)}` : undefined,
        }}
      >
        <NodeResizer
          isVisible={Boolean(selected && !data.locked)}
          minWidth={180}
          minHeight={120}
          onResizeEnd={(_e, params) => {
            updateNodeDimensions(id, params.width, params.height);
          }}
        />

        {/* Header label pill */}
        <div
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (!data.locked) setNodeEditing(id, true);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tl-[14px] rounded-br-xl cursor-grab active:cursor-grabbing select-none"
          style={{
            backgroundColor: hexToRgba(accent, isDark ? 0.2 : 0.14),
            borderRight: `1px solid ${hexToRgba(accent, 0.35)}`,
            borderBottom: `1px solid ${hexToRgba(accent, 0.35)}`,
          }}
        >
          <SymbolIcon icon={data.icon} size={14} color={accent} />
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
              className="px-1 py-0 bg-slate-950/50 border border-sky-400/70 rounded outline-none text-[11.5px] font-semibold text-slate-900 dark:text-slate-100"
            />
          ) : (
            <span
              className="text-[11.5px] font-semibold tracking-wide"
              style={{ color: isDark ? '#e2e8f0' : '#1e293b' }}
            >
              {data.label}
            </span>
          )}
          {data.locked && <Lock size={10} className="text-slate-400 ml-0.5" />}
        </div>

        {/* Optional subtle description in top-right */}
        {data.description && (
          <div
            className="absolute top-1.5 right-3 text-[10px] font-medium pointer-events-none select-none truncate max-w-[45%]"
            style={{ color: isDark ? hexToRgba(accent, 0.75) : hexToRgba(accent, 0.85) }}
          >
            {data.description}
          </div>
        )}

        <NodeHandles />
      </div>
    );
  }
);

BoundaryNode.displayName = 'BoundaryNode';
