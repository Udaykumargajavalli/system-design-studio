import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  SYMBOL_CATEGORIES,
  getAllSymbols,
  searchSymbols,
} from '../symbols/library';
import { SymbolIcon } from '../symbols/iconRenderer';
import { useStudioStore } from '../store/useStudioStore';
import type { SymbolCategoryId, SymbolDefinition } from '../types/architecture';
import { hexToRgba } from '../utils/colors';

export const LeftSidebar: React.FC = () => {
  const leftSidebarOpen = useStudioStore((s) => s.leftSidebarOpen);
  const leftSidebarWidth = useStudioStore((s) => s.leftSidebarWidth);
  const setLeftSidebarWidth = useStudioStore((s) => s.setLeftSidebarWidth);
  const recentSymbols = useStudioStore((s) => s.recentSymbols);
  const customSymbols = useStudioStore((s) => s.customSymbols);
  const removeCustomSymbol = useStudioStore((s) => s.removeCustomSymbol);
  const setCustomSymbolModalOpen = useStudioStore((s) => s.setCustomSymbolModalOpen);
  const addNodeFromSymbol = useStudioStore((s) => s.addNodeFromSymbol);
  const viewport = useStudioStore((s) => s.viewport);

  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    recent: true,
    custom: true,
    general: true,
    databases: true,
    caching: false,
    messaging: true,
    'cloud-aws': false,
    'cloud-azure': false,
    'cloud-gcp': false,
    devops: false,
    ml: true,
    genai: true,
    observability: false,
    apps: true,
    boundaries: true,
    shapes: true,
  });

  const allSymbols = useMemo(() => getAllSymbols(customSymbols), [customSymbols]);

  const filteredSymbols = useMemo(
    () => searchSymbols(query, customSymbols),
    [query, customSymbols]
  );

  const recentList = useMemo(() => {
    const map = new Map(allSymbols.map((s) => [s.id, s]));
    return recentSymbols
      .map((id) => map.get(id))
      .filter((s): s is SymbolDefinition => Boolean(s));
  }, [recentSymbols, allSymbols]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<SymbolCategoryId, SymbolDefinition[]>();
    for (const sym of filteredSymbols) {
      const list = groups.get(sym.category) ?? [];
      list.push(sym);
      groups.set(sym.category, list);
    }
    return groups;
  }, [filteredSymbols]);

  const toggleCategory = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDragStart = (e: React.DragEvent, symbol: SymbolDefinition) => {
    e.dataTransfer.setData('application/sds-symbol', JSON.stringify(symbol));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Double-click convenience: place in a clean non-overlapping slot in the visible canvas
  const handleQuickAdd = (symbol: SymbolDefinition) => {
    const existingNodes = useStudioStore.getState().nodes;
    const leftOffset = leftSidebarWidth;
    const rightOffset = useStudioStore.getState().rightSidebarOpen
      ? useStudioStore.getState().rightSidebarWidth
      : 0;
    const visibleWidth = Math.max(300, window.innerWidth - leftOffset - rightOffset);
    const visibleHeight = Math.max(240, window.innerHeight - 48);
    const zoom = viewport.zoom || 1;

    const baseCenterX = (-viewport.x + visibleWidth * 0.5) / zoom;
    const baseCenterY = (-viewport.y + visibleHeight * 0.5) / zoom;

    const colSpacing = 236;
    const rowSpacing = 112;
    const slotOffsets: Array<[number, number]> =
      visibleWidth < 740
        ? [
            [0, 0],
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1],
          ]
        : [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [1, 1],
            [-1, 1],
            [0, -1],
            [1, -1],
            [-1, -1],
          ];

    let targetX = baseCenterX;
    let targetY = baseCenterY;
    for (let i = 0; i < 40; i++) {
      const [col, row] =
        i < slotOffsets.length
          ? slotOffsets[i]
          : [(i % 5) - 2, Math.floor(i / 5) - 1];
      const candidateX = baseCenterX + col * colSpacing;
      const candidateY = baseCenterY + row * rowSpacing;
      const overlaps = existingNodes.some(
        (n) =>
          Math.abs(n.position.x + 98 - candidateX) < 160 &&
          Math.abs(n.position.y + 35 - candidateY) < 64
      );
      if (!overlaps) {
        targetX = candidateX;
        targetY = candidateY;
        break;
      }
      targetX = candidateX + 24;
      targetY = candidateY + 24;
    }

    addNodeFromSymbol(symbol, { x: targetX, y: targetY });
  };

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftSidebarWidth;
    const onMove = (ev: MouseEvent) => {
      setLeftSidebarWidth(startWidth + (ev.clientX - startX));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  if (!leftSidebarOpen) return null;

  const isSearching = query.trim().length > 0;

  return (
    <aside
      className="relative flex flex-col h-full shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] select-none z-20"
      style={{ width: leftSidebarWidth }}
    >
      {/* Header + Search */}
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-800/90 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Symbol Library
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
            {allSymbols.length} items
          </span>
        </div>

        <div className="relative">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kafka, LLM, VPC..."
            className="w-full pl-8 pr-7 py-1.5 rounded-lg text-[12px] bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-sky-500/70 transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              title="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          onClick={() => setCustomSymbolModalOpen(true)}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] font-medium bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/25 transition-colors cursor-pointer"
        >
          <Plus size={13} />
          New Custom Symbol / Upload Icon
        </button>
      </div>

      {/* Scrollable categories */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {/* Recently used */}
        {!isSearching && recentList.length > 0 && (
          <div className="mb-1">
            <button
              onClick={() => toggleCategory('recent')}
              className="w-full flex items-center gap-1.5 px-1.5 py-1.5 rounded-md text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            >
              {expanded.recent ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              <Clock size={12} className="text-sky-400" />
              <span className="flex-1 text-left">Recently Used</span>
              <span className="text-[10px] opacity-70">{recentList.length}</span>
            </button>
            {expanded.recent && (
              <div className="grid grid-cols-2 gap-1.5 pt-1 pb-2 px-0.5">
                {recentList.map((sym) => (
                  <SymbolTile
                    key={`recent-${sym.id}`}
                    symbol={sym}
                    onDragStart={handleDragStart}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Categories */}
        {SYMBOL_CATEGORIES.map((cat) => {
          const items = groupedByCategory.get(cat.id);
          if (!items || items.length === 0) return null;
          const isOpen = isSearching || Boolean(expanded[cat.id]);

          return (
            <div key={cat.id} className="mb-0.5">
              <button
                onClick={() => toggleCategory(cat.id)}
                className="w-full flex items-center gap-1.5 px-1.5 py-1.5 rounded-md text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.defaultColor }}
                />
                <span className="flex-1 text-left truncate">{cat.label}</span>
                <span className="text-[10px] opacity-65 tabular-nums">{items.length}</span>
              </button>

              {isOpen && (
                <div className="grid grid-cols-2 gap-1.5 pt-1 pb-2 px-0.5">
                  {items.map((sym) => (
                    <SymbolTile
                      key={sym.id}
                      symbol={sym}
                      onDragStart={handleDragStart}
                      onQuickAdd={handleQuickAdd}
                      onDelete={sym.isCustom ? () => removeCustomSymbol(sym.id) : undefined}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isSearching && filteredSymbols.length === 0 && (
          <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
            No symbols match &ldquo;{query}&rdquo;
          </div>
        )}
      </div>

      {/* Footer tip */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800/80 text-[10.5px] text-slate-400 dark:text-slate-500">
        Drag to canvas · Double-click to quick-add
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={startResize}
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-sky-500/60 transition-colors"
      />
    </aside>
  );
};

interface SymbolTileProps {
  symbol: SymbolDefinition;
  onDragStart: (e: React.DragEvent, symbol: SymbolDefinition) => void;
  onQuickAdd: (symbol: SymbolDefinition) => void;
  onDelete?: () => void;
}

const SymbolTile: React.FC<SymbolTileProps> = React.memo(
  ({ symbol, onDragStart, onQuickAdd, onDelete }) => {
    return (
      <div
        draggable
        onDragStart={(e) => onDragStart(e, symbol)}
        onDoubleClick={() => onQuickAdd(symbol)}
        title={`${symbol.name}${symbol.description ? ` — ${symbol.description}` : ''}\nDrag onto canvas or double-click`}
        className="group relative flex items-center gap-2 px-2 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/80 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800/90 hover:border-sky-500/45 cursor-grab active:cursor-grabbing transition-all"
      >
        <div
          className="flex items-center justify-center rounded-md shrink-0"
          style={{
            width: 24,
            height: 24,
            backgroundColor: hexToRgba(symbol.color, 0.14),
          }}
        >
          <SymbolIcon icon={symbol.icon} size={14} color={symbol.color} />
        </div>
        <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 truncate leading-tight">
          {symbol.name}
        </span>

        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 p-0.5 rounded bg-rose-500/20 text-rose-400 hover:bg-rose-500/35"
            title="Delete custom symbol"
          >
            <Trash2 size={10} />
          </button>
        )}
      </div>
    );
  }
);

SymbolTile.displayName = 'SymbolTile';
