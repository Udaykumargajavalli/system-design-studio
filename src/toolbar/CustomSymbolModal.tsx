import React, { useMemo, useRef, useState } from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import {
  CUSTOM_SVG_KEYS,
  LUCIDE_ICON_NAMES,
  SymbolIcon,
} from '../symbols/iconRenderer';
import { ACCENT_COLORS } from '../utils/colors';
import { createId } from '../utils/id';
import type { NodeKind } from '../types/architecture';

export const CustomSymbolModal: React.FC = () => {
  const open = useStudioStore((s) => s.customSymbolModalOpen);
  const setOpen = useStudioStore((s) => s.setCustomSymbolModalOpen);
  const addCustomSymbol = useStudioStore((s) => s.addCustomSymbol);
  const addNodeFromSymbol = useStudioStore((s) => s.addNodeFromSymbol);
  const viewport = useStudioStore((s) => s.viewport);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<NodeKind>('component');
  const [color, setColor] = useState('#38bdf8');
  const [icon, setIcon] = useState('Cpu');
  const [iconQuery, setIconQuery] = useState('');
  const [addToCanvasNow, setAddToCanvasNow] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const iconChoices = useMemo(() => {
    const all = [...CUSTOM_SVG_KEYS, ...LUCIDE_ICON_NAMES];
    const q = iconQuery.trim().toLowerCase();
    if (!q) return all.slice(0, 48);
    return all.filter((k) => k.toLowerCase().includes(q)).slice(0, 48);
  }, [iconQuery]);

  if (!open) return null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIcon(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreate = async () => {
    const cleanName = name.trim();
    if (!cleanName) return;

    const sym = {
      id: createId('custom'),
      name: cleanName,
      description: description.trim(),
      category: 'custom' as const,
      kind,
      icon,
      color,
      isCustom: true,
      isBoundary: kind === 'boundary',
      defaultWidth: kind === 'boundary' ? 380 : 176,
      defaultHeight: kind === 'boundary' ? 240 : 68,
      borderStyle: kind === 'boundary' ? ('dashed' as const) : ('solid' as const),
      tags: ['custom', cleanName.toLowerCase()],
    };

    await addCustomSymbol(sym);

    if (addToCanvasNow) {
      const cx = (-viewport.x + window.innerWidth * 0.45) / (viewport.zoom || 1);
      const cy = (-viewport.y + window.innerHeight * 0.45) / (viewport.zoom || 1);
      addNodeFromSymbol(sym, { x: cx, y: cy });
    }

    setName('');
    setDescription('');
    setOpen(false);
  };

  const inputClass =
    'w-full px-3 py-1.5 rounded-lg text-[12.5px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-sky-500/70';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Custom Symbol"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Create Custom Symbol / Upload Icon
          </h2>
          <button
            aria-label="Close custom symbol modal"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${color}24`,
                border: `1.5px solid ${color}66`,
              }}
            >
              <SymbolIcon icon={icon} size={24} color={color} />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold truncate">
                {name.trim() || 'Custom Component'}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {description.trim() || 'Saved locally in your Custom Symbols library'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Payments Core"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                Type
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as NodeKind)}
                className={inputClass}
              >
                <option value="component">Component Node</option>
                <option value="boundary">Boundary Container</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short subtitle shown on the node"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-1.5 items-center">
              {ACCENT_COLORS.slice(0, 12).map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-5 h-5 rounded-md cursor-pointer ${
                    color === c ? 'ring-2 ring-white scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-6 h-5 bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                Icon (Built-in or Upload SVG/PNG)
              </label>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 cursor-pointer"
              >
                <Upload size={11} /> Upload Icon
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.svg"
                onChange={handleUpload}
                className="hidden"
              />
            </div>
            <input
              type="text"
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder="Filter built-in icons..."
              className={inputClass}
            />
            <div className="grid grid-cols-8 gap-1 max-h-28 overflow-y-auto p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              {iconChoices.map((k) => (
                <button
                  key={k}
                  onClick={() => setIcon(k)}
                  className={`p-1.5 rounded-md flex items-center justify-center hover:bg-sky-500/20 cursor-pointer ${
                    icon === k ? 'bg-sky-500/25 ring-1 ring-sky-400' : ''
                  }`}
                  title={k}
                >
                  <SymbolIcon icon={k} size={15} color={color} />
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={addToCanvasNow}
              onChange={(e) => setAddToCanvasNow(e.target.checked)}
              className="accent-sky-400"
            />
            Also drop onto canvas immediately
          </label>

          <button
            onClick={() => void handleCreate()}
            disabled={!name.trim()}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12.5px] font-semibold bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 transition-colors cursor-pointer"
          >
            <Plus size={15} /> Save Custom Symbol
          </button>
        </div>
      </div>
    </div>
  );
};
