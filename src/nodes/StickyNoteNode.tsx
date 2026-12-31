import React, { useEffect, useRef, useState } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import type { ArchitectureNode as ArchNodeType } from '../types/architecture';
import { useStudioStore } from '../store/useStudioStore';
import { hexToRgba } from '../utils/colors';
import { NodeHandles } from './NodeHandles';

export const StickyNoteNode: React.FC<NodeProps<ArchNodeType>> = React.memo(
  ({ id, data, selected }) => {
    const updateNodeData = useStudioStore((s) => s.updateNodeData);
    const updateNodeDimensions = useStudioStore((s) => s.updateNodeDimensions);
    const setNodeEditing = useStudioStore((s) => s.setNodeEditing);
    const theme = useStudioStore((s) => s.theme);

    const [draft, setDraft] = useState(data.description || data.label);
    const ref = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
      setDraft(data.description || data.label);
    }, [data.description, data.label]);

    useEffect(() => {
      if (data.isEditing && ref.current) {
        ref.current.focus();
      }
    }, [data.isEditing]);

    const commit = () => {
      updateNodeData(id, { description: draft, label: draft.split('\n')[0] || 'Note' });
      setNodeEditing(id, false);
    };

    const isDark = theme === 'dark';
    const accent = data.color || '#eab308';

    return (
      <div
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!data.locked) setNodeEditing(id, true);
        }}
        className="relative w-full h-full rounded-lg p-3 flex flex-col select-none shadow-lg"
        style={{
          backgroundColor: data.bgColor || hexToRgba(accent, isDark ? 0.2 : 0.22),
          border: `1.5px solid ${selected ? accent : hexToRgba(accent, 0.5)}`,
          opacity: data.opacity ?? 1,
        }}
      >
        <NodeResizer
          isVisible={Boolean(selected && !data.locked)}
          minWidth={120}
          minHeight={72}
          onResizeEnd={(_e, params) => {
            updateNodeDimensions(id, params.width, params.height);
          }}
        />
        <div
          className="h-1 w-10 rounded-full mb-2 opacity-75 shrink-0"
          style={{ backgroundColor: accent }}
        />
        {data.isEditing ? (
          <textarea
            ref={ref}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDraft(data.description || data.label);
                setNodeEditing(id, false);
              }
              e.stopPropagation();
            }}
            className="flex-1 w-full bg-transparent outline-none resize-none leading-relaxed"
            style={{
              fontSize: data.fontSize ?? 12.5,
              color: isDark ? '#fef9c3' : '#1e293b',
            }}
          />
        ) : (
          <div
            className="flex-1 w-full overflow-hidden whitespace-pre-wrap break-words leading-relaxed"
            style={{
              fontSize: data.fontSize ?? 12.5,
              color: isDark ? '#fef9c3' : '#1e293b',
            }}
          >
            {data.description || data.label}
          </div>
        )}
        <NodeHandles />
      </div>
    );
  }
);

StickyNoteNode.displayName = 'StickyNoteNode';
