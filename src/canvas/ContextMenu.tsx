import React, { useEffect, useRef } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Boxes,
  ClipboardPaste,
  Copy,
  Edit3,
  Layers,
  Lock,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Trash2,
  Ungroup,
  Unlock,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

interface ContextMenuProps {
  onFitView: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ onFitView }) => {
  const menu = useStudioStore((s) => s.contextMenu);
  const setContextMenu = useStudioStore((s) => s.setContextMenu);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);
  const clipboard = useStudioStore((s) => s.clipboard);

  const setNodeEditing = useStudioStore((s) => s.setNodeEditing);
  const duplicateNodeById = useStudioStore((s) => s.duplicateNodeById);
  const copySelected = useStudioStore((s) => s.copySelected);
  const pasteClipboard = useStudioStore((s) => s.pasteClipboard);
  const deleteNodeById = useStudioStore((s) => s.deleteNodeById);
  const deleteEdgeById = useStudioStore((s) => s.deleteEdgeById);
  const groupSelected = useStudioStore((s) => s.groupSelected);
  const ungroupSelected = useStudioStore((s) => s.ungroupSelected);
  const toggleLockNode = useStudioStore((s) => s.toggleLockNode);
  const bringForward = useStudioStore((s) => s.bringForward);
  const sendBackward = useStudioStore((s) => s.sendBackward);
  const bringToFront = useStudioStore((s) => s.bringToFront);
  const sendToBack = useStudioStore((s) => s.sendToBack);
  const reverseEdge = useStudioStore((s) => s.reverseEdge);
  const updateEdgeData = useStudioStore((s) => s.updateEdgeData);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', onEsc);
    };
  }, [setContextMenu]);

  if (!menu) return null;

  const targetNode = menu.type === 'node' ? nodes.find((n) => n.id === menu.targetId) : undefined;
  const targetEdge = menu.type === 'edge' ? edges.find((e) => e.id === menu.targetId) : undefined;
  const selectedNodes = nodes.filter((n) => n.selected);
  const hasBoundarySelected = selectedNodes.some((n) => n.data.kind === 'boundary');

  const closeAnd = (fn: () => void) => {
    fn();
    setContextMenu(null);
  };

  const itemClass =
    'w-full flex items-center gap-2.5 px-3 py-1.5 text-[12px] text-left rounded-md transition-colors hover:bg-sky-500/15 text-slate-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-300';
  const dangerClass =
    'w-full flex items-center gap-2.5 px-3 py-1.5 text-[12px] text-left rounded-md transition-colors hover:bg-rose-500/15 text-rose-600 dark:text-rose-400';

  const left = Math.min(menu.x, window.innerWidth - 220);
  const top = Math.min(menu.y, window.innerHeight - 320);

  return (
    <div
      ref={ref}
      className="fixed z-50 w-52 p-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 shadow-2xl"
      style={{ left, top }}
    >
      {menu.type === 'node' && targetNode && (
        <>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => setNodeEditing(targetNode.id, true))}
          >
            <Edit3 size={14} /> Rename
          </button>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => duplicateNodeById(targetNode.id))}
          >
            <Copy size={14} /> Duplicate
          </button>
          <button className={itemClass} onClick={() => closeAnd(copySelected)}>
            <Copy size={14} /> Copy
          </button>

          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

          {selectedNodes.length >= 1 && (
            <button className={itemClass} onClick={() => closeAnd(() => groupSelected())}>
              <Boxes size={14} /> Group Selected
            </button>
          )}
          {hasBoundarySelected && (
            <button className={itemClass} onClick={() => closeAnd(ungroupSelected)}>
              <Ungroup size={14} /> Ungroup Boundary
            </button>
          )}

          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

          <button
            className={itemClass}
            onClick={() => closeAnd(() => bringForward(targetNode.id))}
          >
            <Layers size={14} /> Bring Forward
          </button>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => bringToFront(targetNode.id))}
          >
            <ArrowUpToLine size={14} /> Bring to Front
          </button>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => sendBackward(targetNode.id))}
          >
            <Layers size={14} /> Send Backward
          </button>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => sendToBack(targetNode.id))}
          >
            <ArrowDownToLine size={14} /> Send to Back
          </button>

          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

          <button
            className={itemClass}
            onClick={() => closeAnd(() => toggleLockNode(targetNode.id))}
          >
            {targetNode.data.locked ? <Unlock size={14} /> : <Lock size={14} />}
            {targetNode.data.locked ? 'Unlock' : 'Lock'}
          </button>
          <button
            className={dangerClass}
            onClick={() => closeAnd(() => deleteNodeById(targetNode.id))}
          >
            <Trash2 size={14} /> Delete
          </button>
        </>
      )}

      {menu.type === 'edge' && targetEdge && (
        <>
          <button
            className={itemClass}
            onClick={() => closeAnd(() => reverseEdge(targetEdge.id))}
          >
            <Repeat size={14} /> Reverse Direction
          </button>
          <button
            className={itemClass}
            onClick={() =>
              closeAnd(() =>
                updateEdgeData(targetEdge.id, {
                  animated: !(targetEdge.data?.animated ?? true),
                })
              )
            }
          >
            {(targetEdge.data?.animated ?? true) ? <Pause size={14} /> : <Play size={14} />}
            {(targetEdge.data?.animated ?? true) ? 'Pause Animation' : 'Play Animation'}
          </button>
          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
          <button
            className={dangerClass}
            onClick={() => closeAnd(() => deleteEdgeById(targetEdge.id))}
          >
            <Trash2 size={14} /> Delete Connection
          </button>
        </>
      )}

      {menu.type === 'pane' && (
        <>
          {clipboard && clipboard.nodes.length > 0 && (
            <button
              className={itemClass}
              onClick={() =>
                closeAnd(() =>
                  pasteClipboard(undefined, { x: menu.canvasX, y: menu.canvasY })
                )
              }
            >
              <ClipboardPaste size={14} /> Paste Here
            </button>
          )}
          <button className={itemClass} onClick={() => closeAnd(onFitView)}>
            <Maximize2 size={14} /> Fit to Screen
          </button>
        </>
      )}
    </div>
  );
};
