import React, { useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Boxes,
  Copy,
  Layers,
  Lock,
  Pause,
  Play,
  Repeat,
  SlidersHorizontal,
  Trash2,
  Ungroup,
  Unlock,
  Upload,
} from 'lucide-react';
import { DEFAULT_EDGE_DATA, useStudioStore } from '../store/useStudioStore';
import {
  CUSTOM_SVG_KEYS,
  LUCIDE_ICON_NAMES,
  SymbolIcon,
} from '../symbols/iconRenderer';
import {
  ACCENT_COLORS,
  BG_TINTS_DARK,
  BG_TINTS_LIGHT,
} from '../utils/colors';
import { EDGE_LABEL_PRESETS, EDGE_SPEED_PRESETS } from '../animation/engine';
import type {
  ArchitectureNode,
  BorderStyleType,
  DataFlowEdge,
  EdgeConnectorType,
  FlowDirection,
  PacketStyle,
} from '../types/architecture';

export const RightSidebar: React.FC = () => {
  const rightSidebarOpen = useStudioStore((s) => s.rightSidebarOpen);
  const rightSidebarWidth = useStudioStore((s) => s.rightSidebarWidth);
  const setRightSidebarWidth = useStudioStore((s) => s.setRightSidebarWidth);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);

  const selectedNodes = useMemo(() => nodes.filter((n) => n.selected), [nodes]);
  const selectedEdges = useMemo(() => edges.filter((e) => e.selected), [edges]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = rightSidebarWidth;
    const onMove = (ev: MouseEvent) => {
      setRightSidebarWidth(startWidth - (ev.clientX - startX));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  if (!rightSidebarOpen) return null;

  return (
    <aside
      className="relative flex flex-col h-full shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] z-20"
      style={{ width: rightSidebarWidth }}
    >
      {/* Resize handle */}
      <div
        onMouseDown={startResize}
        className="absolute top-0 left-0 w-1 h-full cursor-col-resize hover:bg-sky-500/60 transition-colors"
      />

      <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <SlidersHorizontal size={13} className="text-sky-500 dark:text-sky-400" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {selectedNodes.length === 1
            ? selectedNodes[0].data.kind === 'boundary'
              ? 'Boundary Properties'
              : 'Component Properties'
            : selectedNodes.length > 1
            ? `${selectedNodes.length} Selected`
            : selectedEdges.length === 1
            ? 'Connection Properties'
            : 'Project & Canvas'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {selectedNodes.length === 1 && (
          <NodePropertiesEditor node={selectedNodes[0]} allEdges={edges} allNodes={nodes} />
        )}
        {selectedNodes.length > 1 && <MultiNodeEditor nodes={selectedNodes} />}
        {selectedNodes.length === 0 && selectedEdges.length === 1 && (
          <EdgePropertiesEditor edge={selectedEdges[0]} allNodes={nodes} />
        )}
        {selectedNodes.length === 0 && selectedEdges.length === 0 && <CanvasPropertiesEditor />}
      </div>
    </aside>
  );
};

/* ---------- Shared small field components ---------- */
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <label className="block text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
    {children}
  </label>
);

const inputClass =
  'w-full px-2.5 py-1.5 rounded-lg text-[12px] bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500/70 transition-colors';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-2.5 pb-3.5 border-b border-slate-200/80 dark:border-slate-800/80 last:border-b-0">
    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
      {title}
    </div>
    {children}
  </div>
);

/* ---------- Single Node Properties ---------- */
const NodePropertiesEditor: React.FC<{
  node: ArchitectureNode;
  allEdges: DataFlowEdge[];
  allNodes: ArchitectureNode[];
}> = ({ node, allEdges, allNodes }) => {
  const theme = useStudioStore((s) => s.theme);
  const updateNodeData = useStudioStore((s) => s.updateNodeData);
  const updateEdgeData = useStudioStore((s) => s.updateEdgeData);
  const onEdgesChange = useStudioStore((s) => s.onEdgesChange);
  const onNodesChange = useStudioStore((s) => s.onNodesChange);
  const duplicateNodeById = useStudioStore((s) => s.duplicateNodeById);
  const deleteNodeById = useStudioStore((s) => s.deleteNodeById);
  const toggleLockNode = useStudioStore((s) => s.toggleLockNode);
  const ungroupSelected = useStudioStore((s) => s.ungroupSelected);
  const bringForward = useStudioStore((s) => s.bringForward);
  const sendBackward = useStudioStore((s) => s.sendBackward);
  const bringToFront = useStudioStore((s) => s.bringToFront);
  const sendToBack = useStudioStore((s) => s.sendToBack);

  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconQuery, setIconQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const connectedEdges = useMemo(
    () => allEdges.filter((e) => e.source === node.id || e.target === node.id),
    [allEdges, node.id]
  );

  const iconList = useMemo(() => {
    const all = [...CUSTOM_SVG_KEYS, ...LUCIDE_ICON_NAMES];
    const q = iconQuery.trim().toLowerCase();
    if (!q) return all.slice(0, 64);
    return all.filter((k) => k.toLowerCase().includes(q)).slice(0, 64);
  }, [iconQuery]);

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateNodeData(node.id, { icon: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const bgTints = theme === 'dark' ? BG_TINTS_DARK : BG_TINTS_LIGHT;
  const widthVal = Math.round(
    node.measured?.width ??
      (typeof node.style?.width === 'number' ? node.style.width : node.data.width ?? 196)
  );
  const heightVal = Math.round(
    node.measured?.height ??
      (typeof node.style?.height === 'number' ? node.style.height : node.data.height ?? 70)
  );
  const [widthDraft, setWidthDraft] = useState(String(widthVal));
  const [heightDraft, setHeightDraft] = useState(String(heightVal));
  React.useEffect(() => setWidthDraft(String(widthVal)), [widthVal, node.id]);
  React.useEffect(() => setHeightDraft(String(heightVal)), [heightVal, node.id]);

  const commitWidth = () => {
    const parsed = parseInt(widthDraft, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(48, Math.min(2000, parsed));
      updateNodeData(node.id, { width: clamped });
      setWidthDraft(String(clamped));
    } else {
      setWidthDraft(String(widthVal));
    }
  };

  const commitHeight = () => {
    const parsed = parseInt(heightDraft, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(28, Math.min(1600, parsed));
      updateNodeData(node.id, { height: clamped });
      setHeightDraft(String(clamped));
    } else {
      setHeightDraft(String(heightVal));
    }
  };

  const selectEdge = (edgeId: string) => {
    onNodesChange(allNodes.map((n) => ({ id: n.id, type: 'select', selected: false })));
    onEdgesChange(allEdges.map((e) => ({ id: e.id, type: 'select', selected: e.id === edgeId })));
  };

  return (
    <>
      <Section title="Identity">
        <div>
          <Label>Name</Label>
          <input
            type="text"
            value={node.data.label}
            onChange={(e) => updateNodeData(node.id, { label: e.target.value }, false)}
            className={inputClass}
          />
        </div>
        <div>
          <Label>Description</Label>
          <textarea
            rows={2}
            value={node.data.description ?? ''}
            onChange={(e) => updateNodeData(node.id, { description: e.target.value }, false)}
            placeholder="Role, SLA, protocol, notes..."
            className={`${inputClass} resize-none`}
          />
        </div>
        {node.data.kind === 'component' && (
          <div>
            <Label>Badge (Optional)</Label>
            <input
              type="text"
              value={node.data.badge ?? ''}
              onChange={(e) => updateNodeData(node.id, { badge: e.target.value }, false)}
              placeholder="e.g. PRIMARY, HA, GPU, v2"
              className={inputClass}
            />
          </div>
        )}
      </Section>

      {node.data.kind !== 'text' && node.data.kind !== 'sticky' && (
        <Section title="Icon">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-300 dark:border-slate-700 shrink-0"
              style={{ backgroundColor: 'rgba(56,189,248,0.08)' }}
            >
              <SymbolIcon icon={node.data.icon} size={20} color={node.data.color} />
            </div>
            <button
              onClick={() => setShowIconPicker((v) => !v)}
              className="flex-1 py-1.5 px-2.5 rounded-lg text-[11.5px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {showIconPicker ? 'Close Picker' : 'Change Icon'}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              title="Upload custom SVG/PNG icon"
            >
              <Upload size={14} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.svg"
              onChange={handleIconUpload}
              className="hidden"
            />
          </div>

          {showIconPicker && (
            <div className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 space-y-2">
              <input
                type="text"
                value={iconQuery}
                onChange={(e) => setIconQuery(e.target.value)}
                placeholder="Search icons..."
                className={inputClass}
              />
              <div className="grid grid-cols-6 gap-1 max-h-36 overflow-y-auto">
                {iconList.map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      updateNodeData(node.id, { icon: key });
                      setShowIconPicker(false);
                    }}
                    title={key}
                    className={`p-1.5 rounded-md flex items-center justify-center hover:bg-sky-500/20 cursor-pointer ${
                      node.data.icon === key ? 'bg-sky-500/25 ring-1 ring-sky-400' : ''
                    }`}
                  >
                    <SymbolIcon icon={key} size={15} color={node.data.color} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>
      )}

      <Section title="Appearance">
        <div>
          <Label>Accent Color</Label>
          <div className="flex flex-wrap gap-1.5 items-center">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updateNodeData(node.id, { color: c })}
                className={`w-5 h-5 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                  node.data.color === c ? 'ring-2 ring-white scale-110 border-white' : 'border-black/20'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            <input
              type="color"
              value={node.data.color || '#38bdf8'}
              onChange={(e) => updateNodeData(node.id, { color: e.target.value }, false)}
              className="w-5 h-5 p-0 rounded-md border border-slate-600/60 bg-transparent cursor-pointer overflow-hidden"
              title="Custom color"
            />
          </div>
        </div>

        <div>
          <Label>Background Color</Label>
          <div className="flex flex-wrap gap-1.5 items-center">
            {bgTints.map((t) => (
              <button
                key={t.label}
                onClick={() => updateNodeData(node.id, { bgColor: t.value })}
                title={t.label}
                className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                  (node.data.bgColor ?? '') === t.value
                    ? 'border-sky-400 text-sky-400 bg-sky-500/10'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Width (px)</Label>
            <input
              type="number"
              min={48}
              max={2000}
              value={widthDraft}
              onChange={(e) => setWidthDraft(e.target.value)}
              onBlur={commitWidth}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitWidth();
              }}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Height (px)</Label>
            <input
              type="number"
              min={28}
              max={1600}
              value={heightDraft}
              onChange={(e) => setHeightDraft(e.target.value)}
              onBlur={commitHeight}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitHeight();
              }}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Border Style</Label>
            <select
              value={node.data.borderStyle || 'solid'}
              onChange={(e) =>
                updateNodeData(node.id, { borderStyle: e.target.value as BorderStyleType })
              }
              className={inputClass}
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
              <option value="none">None</option>
            </select>
          </div>
          <div>
            <Label>Opacity ({Math.round((node.data.opacity ?? 1) * 100)}%)</Label>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={node.data.opacity ?? 1}
              onChange={(e) =>
                updateNodeData(node.id, { opacity: Number(e.target.value) }, false)
              }
              className="w-full accent-sky-400 mt-1.5"
            />
          </div>
        </div>

        {(node.data.kind === 'text' || node.data.kind === 'sticky') && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Font Size</Label>
              <input
                type="number"
                min={10}
                max={48}
                value={node.data.fontSize ?? 14}
                onChange={(e) =>
                  updateNodeData(node.id, { fontSize: Number(e.target.value) || 14 }, false)
                }
                className={inputClass}
              />
            </div>
            <div>
              <Label>Align</Label>
              <div className="flex gap-1">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => updateNodeData(node.id, { textAlign: align })}
                    className={`flex-1 py-1.5 rounded-lg flex items-center justify-center border cursor-pointer ${
                      (node.data.textAlign ?? 'left') === align
                        ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                        : 'border-slate-300 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    {align === 'left' && <AlignLeft size={13} />}
                    {align === 'center' && <AlignCenter size={13} />}
                    {align === 'right' && <AlignRight size={13} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Section>

      {/* Connection settings for this node */}
      <Section title={`Connections (${connectedEdges.length})`}>
        {connectedEdges.length === 0 ? (
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Hover a component and drag from any blue port dot to connect it.
          </p>
        ) : (
          <div className="space-y-1.5">
            {connectedEdges.map((edge) => {
              const isOut = edge.source === node.id;
              const otherId = isOut ? edge.target : edge.source;
              const otherNode = allNodes.find((n) => n.id === otherId);
              const anim = edge.data?.animated ?? true;
              return (
                <div
                  key={edge.id}
                  onClick={() => selectEdge(edge.id)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900/70 hover:bg-sky-500/10 border border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: edge.data?.color || '#38bdf8' }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium truncate text-slate-700 dark:text-slate-200">
                      {isOut ? '→' : '←'} {otherNode?.data.label ?? 'Unknown'}
                    </div>
                    {edge.data?.label && (
                      <div className="text-[10px] text-slate-400 truncate">{edge.data.label}</div>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateEdgeData(edge.id, { animated: !anim });
                    }}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-sky-400"
                    title={anim ? 'Pause flow' : 'Animate flow'}
                  >
                    {anim ? <Pause size={11} /> : <Play size={11} />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {/* Layering & actions */}
      <Section title="Arrange & Actions">
        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => bringToFront(node.id)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            title="Bring to front"
          >
            <ArrowUpToLine size={13} />
          </button>
          <button
            onClick={() => bringForward(node.id)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            title="Bring forward"
          >
            <Layers size={13} />
          </button>
          <button
            onClick={() => sendBackward(node.id)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer opacity-75"
            title="Send backward"
          >
            <Layers size={13} />
          </button>
          <button
            onClick={() => sendToBack(node.id)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            title="Send to back"
          >
            <ArrowDownToLine size={13} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => duplicateNodeById(node.id)}
            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Copy size={12} /> Duplicate
          </button>
          <button
            onClick={() => toggleLockNode(node.id)}
            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {node.data.locked ? <Unlock size={12} /> : <Lock size={12} />}
            {node.data.locked ? 'Unlock' : 'Lock'}
          </button>
        </div>

        {node.data.kind === 'boundary' && (
          <button
            onClick={ungroupSelected}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/30 cursor-pointer"
          >
            <Ungroup size={13} /> Ungroup Boundary
          </button>
        )}

        <button
          onClick={() => deleteNodeById(node.id)}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 border border-rose-500/25 cursor-pointer"
        >
          <Trash2 size={13} /> Delete Component
        </button>
      </Section>
    </>
  );
};

/* ---------- Single Edge Properties (Data Flow!) ---------- */
const EdgePropertiesEditor: React.FC<{
  edge: DataFlowEdge;
  allNodes: ArchitectureNode[];
}> = ({ edge, allNodes }) => {
  const updateEdgeData = useStudioStore((s) => s.updateEdgeData);
  const reverseEdge = useStudioStore((s) => s.reverseEdge);
  const applyEdgeStyleToAll = useStudioStore((s) => s.applyEdgeStyleToAll);
  const deleteEdgeById = useStudioStore((s) => s.deleteEdgeById);

  const data = { ...DEFAULT_EDGE_DATA, ...(edge.data ?? {}) };
  const sourceNode = allNodes.find((n) => n.id === edge.source);
  const targetNode = allNodes.find((n) => n.id === edge.target);

  return (
    <>
      <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-[11px] flex items-center justify-between gap-2">
        <span className="truncate font-medium">{sourceNode?.data.label ?? 'Source'}</span>
        <span className="text-sky-400 font-bold">
          {data.direction === 'bidirectional' ? '⇄' : data.direction === 'reverse' ? '←' : '→'}
        </span>
        <span className="truncate font-medium">{targetNode?.data.label ?? 'Target'}</span>
      </div>

      <Section title="Connection Label">
        <input
          type="text"
          value={data.label ?? ''}
          onChange={(e) => updateEdgeData(edge.id, { label: e.target.value }, false)}
          placeholder="e.g. HTTP request, Kafka event..."
          className={inputClass}
        />
        <div className="flex flex-wrap gap-1 pt-0.5">
          {EDGE_LABEL_PRESETS.slice(0, 12).map((preset) => (
            <button
              key={preset}
              onClick={() => updateEdgeData(edge.id, { label: preset })}
              className={`px-1.5 py-0.5 rounded text-[10px] border cursor-pointer transition-colors ${
                data.label === preset
                  ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-sky-500/50'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={data.labelBg !== false}
            onChange={(e) => updateEdgeData(edge.id, { labelBg: e.target.checked })}
            className="accent-sky-400"
          />
          Show pill background behind label
        </label>
      </Section>

      <Section title="Animated Data Flow">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-slate-700 dark:text-slate-200">
            Animate this connection
          </span>
          <button
            onClick={() => updateEdgeData(edge.id, { animated: !data.animated })}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
              data.animated
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
            }`}
          >
            {data.animated ? <Play size={11} /> : <Pause size={11} />}
            {data.animated ? 'On' : 'Paused'}
          </button>
        </div>

        <div>
          <Label>Direction</Label>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { v: 'forward', label: 'Forward →' },
                { v: 'reverse', label: '← Reverse' },
                { v: 'bidirectional', label: '⇄ Both' },
              ] as { v: FlowDirection; label: string }[]
            ).map((d) => (
              <button
                key={d.v}
                onClick={() => updateEdgeData(edge.id, { direction: d.v })}
                className={`py-1.5 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                  data.direction === d.v
                    ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => reverseEdge(edge.id)}
            className="mt-1.5 w-full flex items-center justify-center gap-1.5 py-1 rounded-lg text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Repeat size={12} /> Swap Source ↔ Target
          </button>
        </div>

        <div>
          <Label>Animation Speed ({data.speed.toFixed(2)}×)</Label>
          <input
            type="range"
            min={0.25}
            max={3.5}
            step={0.25}
            value={data.speed}
            onChange={(e) =>
              updateEdgeData(edge.id, { speed: Number(e.target.value) }, false)
            }
            className="w-full accent-sky-400"
          />
          <div className="flex gap-1 mt-1">
            {EDGE_SPEED_PRESETS.map((p) => (
              <button
                key={p.value}
                onClick={() => updateEdgeData(edge.id, { speed: p.value })}
                className={`flex-1 py-0.5 rounded text-[10px] border cursor-pointer ${
                  Math.abs(data.speed - p.value) < 0.01
                    ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Data Packet Style</Label>
          <div className="grid grid-cols-4 gap-1">
            {(['dots', 'packets', 'pulse', 'none'] as PacketStyle[]).map((style) => (
              <button
                key={style}
                onClick={() => updateEdgeData(edge.id, { packetStyle: style })}
                className={`py-1 rounded-lg text-[10.5px] capitalize border cursor-pointer ${
                  data.packetStyle === style
                    ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {data.packetStyle !== 'none' && (
          <div>
            <Label>Packet Count ({data.packetCount})</Label>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={data.packetCount}
              onChange={(e) =>
                updateEdgeData(edge.id, { packetCount: Number(e.target.value) }, false)
              }
              className="w-full accent-sky-400"
            />
          </div>
        )}
      </Section>

      <Section title="Connector Style">
        <div>
          <Label>Path Type</Label>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { v: 'smoothstep', label: 'Orthogonal' },
                { v: 'bezier', label: 'Curved' },
                { v: 'straight', label: 'Straight' },
              ] as { v: EdgeConnectorType; label: string }[]
            ).map((t) => (
              <button
                key={t.v}
                onClick={() => updateEdgeData(edge.id, { connectorType: t.v })}
                className={`py-1.5 rounded-lg text-[10.5px] font-medium border cursor-pointer ${
                  data.connectorType === t.v
                    ? 'border-sky-400 bg-sky-500/15 text-sky-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Color</Label>
          <div className="flex flex-wrap gap-1.5 items-center">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updateEdgeData(edge.id, { color: c })}
                className={`w-5 h-5 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                  data.color === c ? 'ring-2 ring-white scale-110' : 'border-black/20'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={data.color}
              onChange={(e) => updateEdgeData(edge.id, { color: e.target.value }, false)}
              className="w-5 h-5 p-0 rounded-md border border-slate-600/60 bg-transparent cursor-pointer overflow-hidden"
              title="Custom color"
            />
          </div>
        </div>

        <div>
          <Label>Thickness ({data.strokeWidth}px)</Label>
          <input
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={data.strokeWidth}
            onChange={(e) =>
              updateEdgeData(edge.id, { strokeWidth: Number(e.target.value) }, false)
            }
            className="w-full accent-sky-400"
          />
        </div>

        <div className="space-y-1.5 pt-1">
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={data.dashed}
              onChange={(e) => updateEdgeData(edge.id, { dashed: e.target.checked })}
              className="accent-sky-400"
            />
            Animated dashed line
          </label>
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={data.showArrowhead}
              onChange={(e) => updateEdgeData(edge.id, { showArrowhead: e.target.checked })}
              className="accent-sky-400"
            />
            Directional arrowheads
          </label>
        </div>

        <button
          onClick={() =>
            applyEdgeStyleToAll({
              connectorType: data.connectorType,
              packetStyle: data.packetStyle,
              packetCount: data.packetCount,
              dashed: data.dashed,
              strokeWidth: data.strokeWidth,
              showArrowhead: data.showArrowhead,
            })
          }
          className="w-full py-1.5 rounded-lg text-[11px] font-medium bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 dark:text-sky-400 border border-sky-500/25 cursor-pointer"
        >
          Apply Style to All Connections
        </button>
      </Section>

      <button
        onClick={() => deleteEdgeById(edge.id)}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 border border-rose-500/25 cursor-pointer"
      >
        <Trash2 size={13} /> Delete Connection
      </button>
    </>
  );
};

/* ---------- Multi-select actions ---------- */
const MultiNodeEditor: React.FC<{ nodes: ArchitectureNode[] }> = ({ nodes }) => {
  const groupSelected = useStudioStore((s) => s.groupSelected);
  const ungroupSelected = useStudioStore((s) => s.ungroupSelected);
  const duplicateSelected = useStudioStore((s) => s.duplicateSelected);
  const toggleLockSelected = useStudioStore((s) => s.toggleLockSelected);
  const deleteSelected = useStudioStore((s) => s.deleteSelected);

  const hasBoundary = nodes.some((n) => n.data.kind === 'boundary');

  return (
    <Section title={`${nodes.length} Components Selected`}>
      <button
        onClick={() => groupSelected('Group Boundary', '#6366f1')}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-[12px] font-medium bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/35 cursor-pointer"
      >
        <Boxes size={14} /> Group into Boundary
      </button>
      {hasBoundary && (
        <button
          onClick={ungroupSelected}
          className="w-full flex items-center justify-center gap-2 py-1.5 rounded-lg text-[12px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
        >
          <Ungroup size={14} /> Ungroup Selected Boundaries
        </button>
      )}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={duplicateSelected}
          className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
        >
          <Copy size={12} /> Duplicate
        </button>
        <button
          onClick={toggleLockSelected}
          className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
        >
          <Lock size={12} /> Lock / Unlock
        </button>
      </div>
      <button
        onClick={deleteSelected}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11.5px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 border border-rose-500/25 cursor-pointer"
      >
        <Trash2 size={13} /> Delete Selected
      </button>
    </Section>
  );
};

/* ---------- Project & Canvas Settings ---------- */
const CanvasPropertiesEditor: React.FC = () => {
  const projectName = useStudioStore((s) => s.projectName);
  const projectDescription = useStudioStore((s) => s.projectDescription);
  const setProjectName = useStudioStore((s) => s.setProjectName);
  const setProjectDescription = useStudioStore((s) => s.setProjectDescription);
  const nodes = useStudioStore((s) => s.nodes);
  const edges = useStudioStore((s) => s.edges);
  const showGrid = useStudioStore((s) => s.showGrid);
  const setShowGrid = useStudioStore((s) => s.setShowGrid);
  const snapToGrid = useStudioStore((s) => s.snapToGrid);
  const setSnapToGrid = useStudioStore((s) => s.setSnapToGrid);
  const gridSize = useStudioStore((s) => s.gridSize);
  const setGridSize = useStudioStore((s) => s.setGridSize);
  const showGuides = useStudioStore((s) => s.showGuides);
  const setShowGuides = useStudioStore((s) => s.setShowGuides);
  const showMinimap = useStudioStore((s) => s.showMinimap);
  const setShowMinimap = useStudioStore((s) => s.setShowMinimap);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const globalSpeed = useStudioStore((s) => s.globalSpeed);
  const setGlobalSpeed = useStudioStore((s) => s.setGlobalSpeed);
  const togglePlayPause = useStudioStore((s) => s.togglePlayPause);
  const respectReducedMotion = useStudioStore((s) => s.respectReducedMotion);
  const setRespectReducedMotion = useStudioStore((s) => s.setRespectReducedMotion);

  return (
    <>
      <Section title="Active Project">
        <div>
          <Label>Project Name</Label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <Label>Notes / Architecture Summary</Label>
          <textarea
            rows={3}
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            placeholder="Describe goals, SLOs, traffic assumptions..."
            className={`${inputClass} resize-none`}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-base font-bold text-sky-500 dark:text-sky-400 tabular-nums">
              {nodes.length}
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Components</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-base font-bold text-emerald-500 dark:text-emerald-400 tabular-nums">
              {edges.length}
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Connections</div>
          </div>
        </div>
      </Section>

      <Section title="Global Data Flow">
        <button
          onClick={togglePlayPause}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-[12px] font-semibold cursor-pointer ${
            isPlaying
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-300 dark:border-slate-700'
          }`}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          {isPlaying ? 'Pause All Animations' : 'Play All Animations'}
        </button>
        <div>
          <Label>Global Speed ({globalSpeed.toFixed(2)}×)</Label>
          <input
            type="range"
            min={0.25}
            max={3}
            step={0.25}
            value={globalSpeed}
            onChange={(e) => setGlobalSpeed(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>
        <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={respectReducedMotion}
            onChange={(e) => setRespectReducedMotion(e.target.checked)}
            className="accent-sky-400"
          />
          Respect OS reduced-motion setting
        </label>
      </Section>

      <Section title="Canvas Settings">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="accent-sky-400"
            />
            Show dotted grid
          </label>
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={snapToGrid}
              onChange={(e) => setSnapToGrid(e.target.checked)}
              className="accent-sky-400"
            />
            Snap to grid
          </label>
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showGuides}
              onChange={(e) => setShowGuides(e.target.checked)}
              className="accent-sky-400"
            />
            Smart alignment guides
          </label>
          <label className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showMinimap}
              onChange={(e) => setShowMinimap(e.target.checked)}
              className="accent-sky-400"
            />
            Show minimap
          </label>
        </div>

        <div>
          <Label>Grid Size ({gridSize}px)</Label>
          <input
            type="range"
            min={8}
            max={40}
            step={4}
            value={gridSize}
            onChange={(e) => setGridSize(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </div>
      </Section>

      <div className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
        Tip: Select any component or animated connection to customize its label, speed, direction, color, and styling here.
      </div>
    </>
  );
};
