export const ACCENT_COLORS = [
  '#38bdf8', // Sky
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#eab308', // Yellow
  '#22c55e', // Green
  '#10b981', // Emerald
  '#14b8a6', // Teal
  '#06b6d4', // Cyan
  '#64748b', // Slate
];

export const BG_TINTS_DARK = [
  { label: 'Default', value: '' },
  { label: 'Slate', value: '#0f172a' },
  { label: 'Navy', value: '#0c1a2e' },
  { label: 'Indigo', value: '#17153b' },
  { label: 'Emerald', value: '#072219' },
  { label: 'Amber', value: '#261a06' },
  { label: 'Rose', value: '#280d18' },
  { label: 'Purple', value: '#1f1033' },
  { label: 'Transparent', value: 'transparent' },
];

export const BG_TINTS_LIGHT = [
  { label: 'Default', value: '' },
  { label: 'White', value: '#ffffff' },
  { label: 'Sky', value: '#f0f9ff' },
  { label: 'Indigo', value: '#eef2ff' },
  { label: 'Emerald', value: '#ecfdf5' },
  { label: 'Amber', value: '#fffbeb' },
  { label: 'Rose', value: '#fff1f2' },
  { label: 'Purple', value: '#faf5ff' },
  { label: 'Transparent', value: 'transparent' },
];

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(56, 189, 248, ${alpha})`;
}
