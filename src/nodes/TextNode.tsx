import React, { useEffect, useRef, useState } from 'react';
import { NodeResizer, type NodeProps } from '@xyflow/react';
import type { ArchitectureNode as ArchNodeType } from '../types/architecture';
import { useStudioStore } from '../store/useStudioStore';
import { NodeHandles } from './NodeHandles';

export const TextNode: React.FC<NodeProps<ArchNodeType>> = React.memo(
  ({ id, data, selected }) => {
    const updateNodeData = useStudioStore((s) => s.updateNodeData);
    const updateNodeDimensions = useStudioStore((s) => s.updateNodeDimensions);
    const setNodeEditing = useStudioStore((s) => s.setNodeEditing);
    const theme = useStudioStore((s) => s.theme);

    const [draft, setDraft] = useState(data.label);
    const inputRef = useRef<HTMLTextAreaElement>(null);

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

    return (
      <div
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!data.locked) setNodeEditing(id, true);
        }}
        className="relative w-full h-full flex items-center px-2 py-1 rounded-md select-none"
        style={{
          backgroundColor: data.bgColor && data.bgColor !== '' ? data.bgColor : 'transparent',
          border: selected ? '1px dashed rgba(56, 189, 248, 0.7)' : '1px solid transparent',
          opacity: data.opacity ?? 1,
          justifyContent:
            data.textAlign === 'center'
              ? 'center'
              : data.textAlign === 'right'
              ? 'flex-end'
              : 'flex-start',
        }}
      >
        <NodeResizer
          isVisible={Boolean(selected && !data.locked)}
          minWidth={60}
          minHeight={28}
          onResizeEnd={(_e, params) => {
            updateNodeDimensions(id, params.width, params.height);
          }}
        />
        {data.isEditing ? (
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitRename();
              }
              if (e.key === 'Escape') {
                setDraft(data.label);
                setNodeEditing(id, false);
              }
              e.stopPropagation();
            }}
            className="w-full h-full bg-transparent outline-none resize-none font-semibold"
            style={{
              fontSize: data.fontSize ?? 18,
              color: data.color || (isDark ? '#f1f5f9' : '#0f172a'),
              textAlign: data.textAlign ?? 'left',
            }}
          />
        ) : (
          <div
            className="w-full font-semibold whitespace-pre-wrap break-words leading-snug"
            style={{
              fontSize: data.fontSize ?? 18,
              color: data.color || (isDark ? '#f1f5f9' : '#0f172a'),
              textAlign: data.textAlign ?? 'left',
            }}
          >
            {data.label}
          </div>
        )}
        <NodeHandles />
      </div>
    );
  }
);

TextNode.displayName = 'TextNode';
