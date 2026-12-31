import React, { useEffect, useRef, useState } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import { Lock } from 'lucide-react';
import type { ArchitectureNode as ArchNodeType } from '../types/architecture';
import { SymbolIcon } from '../symbols/iconRenderer';
import { NodeHandles } from './NodeHandles';
import { useStudioStore } from '../store/useStudioStore';
import { hexToRgba } from '../utils/colors';

export const ArchitectureNode: React.FC<NodeProps<ArchNodeType>> = React.memo(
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
      if (next !== data.label) {
        updateNodeData(id, { label: next });
      }
      setNodeEditing(id, false);
    };

    const isDark = theme === 'dark';
    const accent = data.color || '#38bdf8';
    const borderStyle = data.borderStyle || 'solid';
    const borderWidth = borderStyle === 'none' ? 0 : data.borderWidth ?? 1.5;
    const bgColor =
      data.bgColor && data.bgColor !== ''
        ? data.bgColor
        : isDark
        ? '#131b2b'
        : '#ffffff';

    const borderColor = selected
      ? accent
      : isDark
      ? hexToRgba(accent, 0.38)
      : hexToRgba(accent, 0.48);

    return (
      <div
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!data.locked) setNodeEditing(id, true);
        }}
        className="group relative w-full h-full flex items-center gap-3 px-3 py-2 rounded-xl select-none transition-shadow duration-150"
        style={{
          backgroundColor: bgColor,
          borderStyle,
          borderWidth,
          borderColor,
          opacity: data.opacity ?? 1,
          boxShadow: selected
            ? `0 0 0 2px ${hexToRgba(accent, 0.3)}, 0 10px 26px rgba(0,0,0,${isDark ? 0.45 : 0.14})`
            : isDark
            ? '0 4px 16px rgba(0, 0, 0, 0.32)'
            : '0 3px 12px rgba(15, 23, 42, 0.08)',
        }}
      >
        <NodeResizer
          isVisible={Boolean(selected && !data.locked)}
          minWidth={112}
          minHeight={52}
          onResizeEnd={(_e, params) => {
            updateNodeDimensions(id, params.width, params.height);
          }}
        />

        {/* Subtle accent strip on left */}
        <div
          className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
          style={{ backgroundColor: accent, opacity: selected ? 1 : 0.78 }}
        />

        {/* Icon container */}
        <div
          className="flex items-center justify-center rounded-lg shrink-0"
          style={{
            width: 38,
            height: 38,
            backgroundColor: hexToRgba(accent, isDark ? 0.15 : 0.12),
            border: `1px solid ${hexToRgba(accent, isDark ? 0.28 : 0.24)}`,
          }}
        >
          <SymbolIcon icon={data.icon} size={22} color={accent} />
        </div>

        {/* Text content */}
        <div className="min-w-0 flex-1 flex flex-col justify-center">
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
              className="w-full px-1.5 py-0.5 rounded bg-slate-900/10 dark:bg-slate-950/60 border border-sky-400/70 outline-none text-[13px] font-semibold text-slate-900 dark:text-slate-100"
            />
          ) : (
            <div
              className="font-semibold truncate leading-tight"
              style={{
                fontSize: data.fontSize ?? 13,
                color: isDark ? '#f1f5f9' : '#0f172a',
              }}
              title={data.label}
            >
              {data.label}
            </div>
          )}

          {(data.subtitle || data.description) && !data.isEditing && (
            <div
              className="text-[10.5px] truncate mt-0.5 leading-tight"
              style={{ color: isDark ? '#94a3b8' : '#64748b' }}
              title={data.subtitle || data.description}
            >
              {data.subtitle || data.description}
            </div>
          )}
        </div>

        {/* Optional badge */}
        {data.badge && (
          <span
            className="absolute -top-2 right-2.5 px-1.5 py-0.2 rounded-full text-[9px] font-semibold uppercase tracking-wide"
            style={{
              backgroundColor: accent,
              color: '#0b0f17',
            }}
          >
            {data.badge}
          </span>
        )}

        {/* Lock indicator */}
        {data.locked && (
          <div
            className="absolute top-1.5 right-1.5 p-0.5 rounded bg-slate-800/70 text-slate-300"
            title="Locked"
          >
            <Lock size={10} />
          </div>
        )}

        <NodeHandles />
      </div>
    );
  }
);

ArchitectureNode.displayName = 'ArchitectureNode';
