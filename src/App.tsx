import React, { useCallback, useEffect, useRef } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useStudioStore } from './store/useStudioStore';
import { TopToolbar } from './toolbar/TopToolbar';
import { LeftSidebar } from './panels/LeftSidebar';
import { RightSidebar } from './panels/RightSidebar';
import { FlowCanvas } from './canvas/FlowCanvas';
import { ProjectsModal } from './toolbar/ProjectsModal';
import { CustomSymbolModal } from './toolbar/CustomSymbolModal';
import { ShortcutsModal } from './toolbar/ShortcutsModal';

function isTypingInInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export default function App() {
  const initialized = useStudioStore((s) => s.initialized);
  const initialize = useStudioStore((s) => s.initialize);
  const isDirty = useStudioStore((s) => s.isDirty);
  const saveCurrentProject = useStudioStore((s) => s.saveCurrentProject);
  const toastMessage = useStudioStore((s) => s.toastMessage);

  const fitViewRef = useRef<() => void>(() => {});
  const registerFitView = useCallback((fn: () => void) => {
    fitViewRef.current = fn;
  }, []);
  const handleFitView = useCallback(() => {
    fitViewRef.current();
  }, []);

  // Hydrate from IndexedDB on mount
  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Debounced auto-save whenever diagram changes
  useEffect(() => {
    if (!initialized || !isDirty) return;
    const timer = window.setTimeout(() => {
      void saveCurrentProject();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [initialized, isDirty, saveCurrentProject]);

  // Also save before tab closes
  useEffect(() => {
    const onBeforeUnload = () => {
      if (useStudioStore.getState().isDirty) {
        void useStudioStore.getState().saveCurrentProject();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingInInput(e.target)) return;

      const s = useStudioStore.getState();
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 's') {
        e.preventDefault();
        void s.saveCurrentProject().then(() => s.showToast('Architecture saved locally'));
        return;
      }

      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        s.undo();
        return;
      }

      if ((mod && key === 'z' && e.shiftKey) || (mod && key === 'y')) {
        e.preventDefault();
        s.redo();
        return;
      }

      if (mod && key === 'c') {
        e.preventDefault();
        s.copySelected();
        return;
      }

      if (mod && key === 'v') {
        e.preventDefault();
        s.pasteClipboard();
        return;
      }

      if (mod && key === 'd') {
        e.preventDefault();
        s.duplicateSelected();
        return;
      }

      if (mod && key === 'g') {
        e.preventDefault();
        s.groupSelected();
        return;
      }

      if (mod && key === 'a') {
        e.preventDefault();
        s.selectAll();
        return;
      }

      if ((mod && key === '0') || (!mod && key === 'f')) {
        e.preventDefault();
        handleFitView();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        s.deleteSelected();
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        s.togglePlayPause();
        return;
      }

      if (e.key === 'Escape') {
        s.clearSelection();
        s.setProjectsModalOpen(false);
        s.setCustomSymbolModalOpen(false);
        s.setShortcutsModalOpen(false);
        return;
      }

      // Arrow key nudging for selected nodes
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const selected = s.nodes.filter((n) => n.selected && !n.data.locked);
        if (selected.length === 0) return;
        e.preventDefault();
        const step = e.shiftKey ? s.gridSize : 4;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        s.pushHistory();
        s.onNodesChange(
          selected.map((n) => ({
            id: n.id,
            type: 'position',
            position: { x: n.position.x + dx, y: n.position.y + dy },
            dragging: false,
          }))
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFitView]);

  if (!initialized) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-[#0b0f17] text-slate-300">
        <div className="flex items-center gap-3 text-sm font-medium">
          <div className="w-4 h-4 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          Loading System Design Studio...
        </div>
      </div>
    );
  }

  return (
    <ReactFlowProvider>
      <div className="w-screen h-screen flex flex-col overflow-hidden bg-[#f8fafc] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
        <TopToolbar onFitView={handleFitView} />

        <div className="flex-1 flex min-h-0 overflow-hidden">
          <LeftSidebar />
          <FlowCanvas onRegisterFitView={registerFitView} />
          <RightSidebar />
        </div>

        {/* Modals */}
        <ProjectsModal />
        <CustomSymbolModal />
        <ShortcutsModal />

        {/* Subtle bottom-center toast */}
        {toastMessage && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full text-[12px] font-medium bg-slate-900/95 dark:bg-slate-800/95 text-slate-100 border border-slate-700/80 shadow-xl pointer-events-none">
            {toastMessage}
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
