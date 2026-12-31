import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

const SHORTCUTS = [
  { keys: 'Space', action: 'Play / Pause all data flow animations' },
  { keys: 'Ctrl / Cmd + Z', action: 'Undo' },
  { keys: 'Ctrl / Cmd + Shift + Z', action: 'Redo' },
  { keys: 'Ctrl / Cmd + S', action: 'Save project locally' },
  { keys: 'Ctrl / Cmd + C', action: 'Copy selected components' },
  { keys: 'Ctrl / Cmd + V', action: 'Paste copied components' },
  { keys: 'Ctrl / Cmd + D', action: 'Duplicate selected' },
  { keys: 'Ctrl / Cmd + G', action: 'Group selected into boundary' },
  { keys: 'Ctrl / Cmd + A', action: 'Select all' },
  { keys: 'Delete / Backspace', action: 'Delete selected items' },
  { keys: 'Arrow Keys', action: 'Nudge selected components (Shift = 16px)' },
  { keys: 'Double-Click Node', action: 'Rename component inline' },
  { keys: 'Right-Click', action: 'Open context menu' },
  { keys: 'F / Ctrl + 0', action: 'Fit architecture to screen' },
  { keys: 'Escape', action: 'Deselect all / Close menus' },
  { keys: 'Scroll / Trackpad', action: 'Pan around the infinite canvas' },
  { keys: 'Ctrl / Cmd + Scroll', action: 'Zoom in and out' },
  { keys: 'Middle-Click Drag', action: 'Pan canvas' },
  { keys: 'Drag on Canvas', action: 'Multi-select box' },
];

export const ShortcutsModal: React.FC = () => {
  const open = useStudioStore((s) => s.shortcutsModalOpen);
  const setOpen = useStudioStore((s) => s.setShortcutsModalOpen);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard Shortcuts"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-sky-400" />
            <h2 className="text-sm font-semibold">Keyboard Shortcuts</h2>
          </div>
          <button
            aria-label="Close keyboard shortcuts modal"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-4 max-h-[70vh] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/80">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between py-2 gap-4">
              <span className="text-[12px] text-slate-600 dark:text-slate-300">{s.action}</span>
              <kbd className="px-2 py-0.5 rounded-md text-[10.5px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-sky-300 whitespace-nowrap">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
