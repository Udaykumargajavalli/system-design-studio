import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  FilePlus2,
  FolderOpen,
  Trash2,
  X,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

export const ProjectsModal: React.FC = () => {
  const open = useStudioStore((s) => s.projectsModalOpen);
  const setOpen = useStudioStore((s) => s.setProjectsModalOpen);
  const projects = useStudioStore((s) => s.projectsList);
  const activeId = useStudioStore((s) => s.projectId);

  const refreshProjectsList = useStudioStore((s) => s.refreshProjectsList);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const openProject = useStudioStore((s) => s.openProject);
  const renameProject = useStudioStore((s) => s.renameProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);

  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  useEffect(() => {
    if (open) {
      void refreshProjectsList();
      setNewName('');
      setRenamingId(null);
    }
  }, [open, refreshProjectsList]);

  if (!open) return null;

  const handleCreate = async () => {
    await createNewProject(newName.trim() || 'Untitled Architecture');
    setNewName('');
  };

  const commitRename = async (id: string) => {
    if (renameDraft.trim()) {
      await renameProject(id, renameDraft.trim());
    }
    setRenamingId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Local Architecture Projects"
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FolderOpen size={17} className="text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Local Architecture Projects
            </h2>
          </div>
          <button
            aria-label="Close projects modal"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Create blank project */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleCreate();
            }}
            placeholder="New blank project name..."
            className="flex-1 px-3 py-1.5 rounded-lg text-[12.5px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500/70"
          />
          <button
            onClick={() => void handleCreate()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors cursor-pointer"
          >
            <FilePlus2 size={14} /> Create Blank
          </button>
        </div>

        {/* Project list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {projects.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No saved projects yet.
            </div>
          ) : (
            projects.map((p) => {
              const isActive = p.id === activeId;
              const isRenaming = renamingId === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    if (!isRenaming) void openProject(p.id);
                  }}
                  className={`group flex items-center gap-3 px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'border-sky-500/60 bg-sky-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-sky-500/40 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {isRenaming ? (
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void commitRename(p.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="flex-1 px-2 py-0.5 rounded bg-slate-950/60 border border-sky-400 text-[13px] outline-none"
                        />
                        <button
                          onClick={() => void commitRename(p.id)}
                          className="p-1 rounded bg-sky-500/20 text-sky-400"
                        >
                          <Check size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold truncate text-slate-900 dark:text-slate-100">
                          {p.name}
                        </span>
                        {isActive && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9.5px] font-semibold bg-sky-500/25 text-sky-400">
                            OPEN
                          </span>
                        )}
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {p.nodeCount} components · {p.edgeCount} connections · Updated{' '}
                      {new Date(p.updatedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 opacity-75 group-hover:opacity-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        setRenamingId(p.id);
                        setRenameDraft(p.name);
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-sky-400 cursor-pointer"
                      title="Rename"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={() => void duplicateProject(p.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-sky-400 cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      onClick={() => void deleteProject(p.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Stored locally in your browser via IndexedDB (no cloud required).</span>
          <span>Auto-save enabled</span>
        </div>
      </div>
    </div>
  );
};
