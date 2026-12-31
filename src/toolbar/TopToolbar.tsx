import React, { useEffect, useRef, useState } from 'react';
import {
  Boxes,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileCode2,
  FilePlus2,
  FolderOpen,
  Image,
  Keyboard,
  Maximize2,
  Moon,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Redo2,
  Save,
  Sun,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import {
  exportDiagramAsPNG,
  exportDiagramAsSVG,
  exportProjectAsJSON,
  parseImportedJSON,
} from '../io/exportImport';
import { exportDiagramAsAnimatedHTML } from '../io/exportHtml';

interface TopToolbarProps {
  onFitView: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({ onFitView }) => {
  const projectName = useStudioStore((s) => s.projectName);
  const setProjectName = useStudioStore((s) => s.setProjectName);
  const isDirty = useStudioStore((s) => s.isDirty);
  const lastSavedAt = useStudioStore((s) => s.lastSavedAt);
  const theme = useStudioStore((s) => s.theme);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);

  const leftSidebarOpen = useStudioStore((s) => s.leftSidebarOpen);
  const rightSidebarOpen = useStudioStore((s) => s.rightSidebarOpen);
  const setLeftSidebarOpen = useStudioStore((s) => s.setLeftSidebarOpen);
  const setRightSidebarOpen = useStudioStore((s) => s.setRightSidebarOpen);

  const past = useStudioStore((s) => s.past);
  const future = useStudioStore((s) => s.future);
  const clipboard = useStudioStore((s) => s.clipboard);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);

  const isPlaying = useStudioStore((s) => s.isPlaying);
  const globalSpeed = useStudioStore((s) => s.globalSpeed);
  const togglePlayPause = useStudioStore((s) => s.togglePlayPause);
  const setGlobalSpeed = useStudioStore((s) => s.setGlobalSpeed);

  const createNewProject = useStudioStore((s) => s.createNewProject);
  const saveCurrentProject = useStudioStore((s) => s.saveCurrentProject);
  const setProjectsModalOpen = useStudioStore((s) => s.setProjectsModalOpen);
  const setShortcutsModalOpen = useStudioStore((s) => s.setShortcutsModalOpen);
  const importProject = useStudioStore((s) => s.importProject);
  const showToast = useStudioStore((s) => s.showToast);

  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const copySelected = useStudioStore((s) => s.copySelected);
  const pasteClipboard = useStudioStore((s) => s.pasteClipboard);
  const deleteSelected = useStudioStore((s) => s.deleteSelected);
  const groupSelected = useStudioStore((s) => s.groupSelected);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportMenuPos, setExportMenuPos] = useState<{ top: number; left: number }>({
    top: 48,
    left: 0,
  });
  const [editingTitle, setEditingTitle] = useState(false);
  const exportBtnRef = useRef<HTMLButtonElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const hasSelection = nodes.some((n) => n.selected) || edges.some((e) => e.selected);
  const hasNodeSelection = nodes.some((n) => n.selected);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(target) &&
        exportBtnRef.current &&
        !exportBtnRef.current.contains(target)
      ) {
        setExportOpen(false);
      }
    };
    const onResize = () => setExportOpen(false);
    window.addEventListener('mousedown', close);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const toggleExportMenu = () => {
    if (!exportOpen && exportBtnRef.current) {
      const rect = exportBtnRef.current.getBoundingClientRect();
      const menuWidth = 248;
      const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
      setExportMenuPos({ top: rect.bottom + 6, left });
    }
    setExportOpen((v) => !v);
  };

  const handleExportAnimatedHTML = () => {
    setExportOpen(false);
    try {
      const s = useStudioStore.getState();
      exportDiagramAsAnimatedHTML(
        {
          id: s.projectId,
          name: s.projectName,
          description: s.projectDescription,
          createdAt: s.projectCreatedAt,
          updatedAt: Date.now(),
          nodeCount: s.nodes.length,
          edgeCount: s.edges.length,
          nodes: s.nodes,
          edges: s.edges,
          viewport: s.viewport,
          animation: {
            isPlaying: s.isPlaying,
            globalSpeed: s.globalSpeed,
            respectReducedMotion: s.respectReducedMotion,
          },
          snapToGrid: s.snapToGrid,
          gridSize: s.gridSize,
        },
        s.theme
      );
      showToast('Exported animated HTML');
    } catch (err) {
      console.error(err);
      showToast('HTML export failed');
    }
  };

  const handleSave = async () => {
    await saveCurrentProject();
    showToast('Architecture saved locally');
  };

  const handleExportJSON = () => {
    const s = useStudioStore.getState();
    exportProjectAsJSON(
      {
        id: s.projectId,
        name: s.projectName,
        description: s.projectDescription,
        createdAt: s.projectCreatedAt,
        updatedAt: Date.now(),
        nodeCount: s.nodes.length,
        edgeCount: s.edges.length,
        nodes: s.nodes,
        edges: s.edges,
        viewport: s.viewport,
        animation: {
          isPlaying: s.isPlaying,
          globalSpeed: s.globalSpeed,
          respectReducedMotion: s.respectReducedMotion,
        },
        snapToGrid: s.snapToGrid,
        gridSize: s.gridSize,
      },
      s.customSymbols
    );
    setExportOpen(false);
    showToast('Exported JSON file');
  };

  const handleExportPNG = async () => {
    setExportOpen(false);
    try {
      const s = useStudioStore.getState();
      await exportDiagramAsPNG(
        s.projectName,
        s.theme === 'dark' ? '#0b0f17' : '#f1f5f9',
        s.nodes,
        s.edges
      );
      showToast('Exported PNG image');
    } catch (err) {
      console.error(err);
      showToast('PNG export failed');
    }
  };

  const handleExportSVG = async () => {
    setExportOpen(false);
    try {
      const s = useStudioStore.getState();
      await exportDiagramAsSVG(
        s.projectName,
        s.theme === 'dark' ? '#0b0f17' : '#f1f5f9',
        s.nodes,
        s.edges
      );
      showToast('Exported SVG vector');
    } catch (err) {
      console.error(err);
      showToast('SVG export failed');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { project, customSymbols } = await parseImportedJSON(file);
      await importProject(project, customSymbols);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import JSON');
    }
    e.target.value = '';
  };

  const btn =
    'flex items-center justify-center gap-1 h-7 px-2 rounded-lg text-[11.5px] font-medium transition-colors text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:pointer-events-none cursor-pointer';
  const divider = 'w-px h-5 bg-slate-200 dark:bg-slate-800 mx-0.5 shrink-0';

  const savedLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <header className="h-12 shrink-0 flex items-center gap-1 px-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] z-30 select-none overflow-x-auto">
      {/* Brand mark & left sidebar toggle */}
      <button
        onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
        className={`${btn} !px-1.5 ${leftSidebarOpen ? 'text-sky-500 dark:text-sky-400' : ''}`}
        title="Toggle symbol library"
      >
        <PanelLeft size={15} />
      </button>

      <div className="flex items-center gap-2 pr-2">
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-sm shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="6" cy="12" r="2.8" fill="white" />
            <circle cx="18" cy="6.5" r="2.8" fill="#bae6fd" />
            <circle cx="18" cy="17.5" r="2.8" fill="#a7f3d0" />
            <path d="M8.6 10.8L15.4 7.7M8.6 13.2L15.4 16.3" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>

        {/* Inline editable project title */}
        {editingTitle ? (
          <input
            autoFocus
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            onBlur={() => {
              setEditingTitle(false);
              void saveCurrentProject();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                setEditingTitle(false);
                void saveCurrentProject();
              }
            }}
            className="w-44 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-sky-400 text-[12.5px] font-semibold outline-none text-slate-900 dark:text-slate-100"
          />
        ) : (
          <button
            onClick={() => setEditingTitle(true)}
            className="max-w-[170px] truncate text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 hover:text-sky-500 dark:hover:text-sky-400 cursor-text"
            title="Click to rename project"
          >
            {projectName}
          </button>
        )}

        <span className="hidden xl:inline-flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
          {isDirty ? (
            '• Unsaved'
          ) : savedLabel ? (
            <>
              <Check size={10} className="text-emerald-500" /> {savedLabel}
            </>
          ) : null}
        </span>
      </div>

      <div className={divider} />

      {/* File actions */}
      <button onClick={() => void createNewProject()} className={btn} title="New blank architecture">
        <FilePlus2 size={14} />
        <span className="hidden md:inline">New</span>
      </button>
      <button onClick={() => void handleSave()} className={btn} title="Save (Ctrl/Cmd+S)">
        <Save size={14} />
        <span className="hidden md:inline">Save</span>
      </button>
      <button onClick={() => setProjectsModalOpen(true)} className={btn} title="Open / Manage projects">
        <FolderOpen size={14} />
        <span className="hidden md:inline">Open</span>
      </button>

      <div className={divider} />

      {/* Edit actions */}
      <button onClick={undo} disabled={past.length === 0} className={`${btn} !px-1.5`} title="Undo (Ctrl/Cmd+Z)">
        <Undo2 size={14} />
      </button>
      <button onClick={redo} disabled={future.length === 0} className={`${btn} !px-1.5`} title="Redo (Ctrl/Cmd+Shift+Z)">
        <Redo2 size={14} />
      </button>
      <button onClick={copySelected} disabled={!hasNodeSelection} className={`${btn} !px-1.5`} title="Copy (Ctrl/Cmd+C)">
        <Copy size={14} />
      </button>
      <button
        onClick={() => pasteClipboard()}
        disabled={!clipboard || clipboard.nodes.length === 0}
        className={`${btn} !px-1.5`}
        title="Paste (Ctrl/Cmd+V)"
      >
        <ClipboardPaste size={14} />
      </button>
      <button
        onClick={() => groupSelected()}
        disabled={!hasNodeSelection}
        className={`${btn} !px-1.5`}
        title="Group selected into boundary (Ctrl/Cmd+G)"
      >
        <Boxes size={14} />
      </button>
      <button
        onClick={deleteSelected}
        disabled={!hasSelection}
        className={`${btn} !px-1.5 hover:!text-rose-400 hover:!bg-rose-500/15`}
        title="Delete selected (Del/Backspace)"
      >
        <Trash2 size={14} />
      </button>

      <div className={divider} />

      {/* Animation playback controls — highlighted! */}
      <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
        <button
          onClick={togglePlayPause}
          className={`flex items-center gap-1 h-6 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
            isPlaying
              ? 'bg-emerald-500/20 text-emerald-500 dark:text-emerald-400'
              : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
          }`}
          title="Play / Pause animated data flow (Space)"
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <div className="flex items-center gap-1 pr-1" title="Global animation speed">
          <input
            type="range"
            min={0.25}
            max={3}
            step={0.25}
            value={globalSpeed}
            onChange={(e) => setGlobalSpeed(Number(e.target.value))}
            className="w-16 accent-sky-400 cursor-pointer"
          />
          <span className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums w-8 text-right">
            {globalSpeed.toFixed(globalSpeed % 1 === 0 ? 0 : 2)}×
          </span>
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Import / Export */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFile}
        className="hidden"
      />
      <button
        onClick={() => importInputRef.current?.click()}
        className={btn}
        title="Import JSON architecture"
      >
        <Upload size={14} />
        <span className="hidden lg:inline">Import</span>
      </button>

      <button
        ref={exportBtnRef}
        onClick={toggleExportMenu}
        className={`${btn} bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25 hover:bg-sky-500/20`}
        title="Export diagram"
      >
        <Download size={14} />
        <span className="hidden lg:inline">Export</span>
      </button>

      {exportOpen && (
        <div
          ref={exportMenuRef}
          className="fixed w-[248px] p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-[100] space-y-0.5"
          style={{ top: exportMenuPos.top, left: exportMenuPos.left }}
        >
          <button
            onClick={handleExportAnimatedHTML}
            className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-emerald-500/15 transition-colors cursor-pointer"
          >
            <FileCode2 size={15} className="text-emerald-500 dark:text-emerald-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                Export as Animated HTML
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Interactive viewer with live animations
              </div>
            </div>
          </button>

          <div className="my-1 border-t border-slate-200 dark:border-slate-800" />

          <button
            onClick={handleExportJSON}
            className="w-full flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg text-left hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <Download size={14} className="text-sky-500 dark:text-sky-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-800 dark:text-slate-100">
                Export as JSON
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Editable project &amp; custom symbols
              </div>
            </div>
          </button>

          <button
            onClick={() => void handleExportPNG()}
            className="w-full flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg text-left hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <Image size={14} className="text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-800 dark:text-slate-100">
                Export as PNG
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Static high-resolution image (2×)
              </div>
            </div>
          </button>

          <button
            onClick={() => void handleExportSVG()}
            className="w-full flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg text-left hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <Image size={14} className="text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-800 dark:text-slate-100">
                Export as SVG
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                Static vector diagram
              </div>
            </div>
          </button>
        </div>
      )}

      <button onClick={onFitView} className={`${btn} !px-1.5`} title="Fit to screen (F)">
        <Maximize2 size={14} />
      </button>

      <button
        onClick={() => setShortcutsModalOpen(true)}
        className={`${btn} !px-1.5`}
        title="Keyboard shortcuts"
      >
        <Keyboard size={14} />
      </button>

      <button
        onClick={toggleTheme}
        className={`${btn} !px-1.5`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
      </button>

      <button
        onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
        className={`${btn} !px-1.5 ${rightSidebarOpen ? 'text-sky-500 dark:text-sky-400' : ''}`}
        title="Toggle properties panel"
      >
        <PanelRight size={15} />
      </button>
    </header>
  );
};
