import { useEffect, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

/**
 * Estimates SVG path length from endpoints so animation duration produces a
 * consistent visual pixel speed regardless of whether an edge is short or long.
 */
export function estimateEdgeDurationSeconds(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  speedMultiplier: number
): number {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;
  const distance = Math.max(80, Math.hypot(dx, dy));
  const basePixelsPerSecond = 110;
  const clampedSpeed = Math.max(0.2, Math.min(5, speedMultiplier));
  const duration = distance / (basePixelsPerSecond * clampedSpeed);
  return Math.max(0.45, Math.min(12, duration));
}

export function getDashAnimationDuration(speedMultiplier: number): string {
  const clampedSpeed = Math.max(0.2, Math.min(5, speedMultiplier));
  const seconds = 0.85 / clampedSpeed;
  return `${Math.max(0.18, Math.min(4.5, seconds)).toFixed(2)}s`;
}

export const EDGE_LABEL_PRESETS = [
  'HTTP request',
  'HTTPS / REST',
  'gRPC call',
  'API response',
  'WebSocket',
  'GraphQL query',
  'Kafka event',
  'Async message',
  'SQL query',
  'NoSQL read/write',
  'Cache hit/miss',
  'Embedding',
  'Vector search',
  'RAG context',
  'Prompt + context',
  'Prediction',
  'Feature retrieval',
  'Batch data',
  'Streaming data',
  'ETL sync',
  'Telemetry / logs',
  'Metrics scrape',
  'CDC stream',
  'Replication',
];

export const EDGE_SPEED_PRESETS = [
  { label: '0.25×', value: 0.25 },
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '1.5×', value: 1.5 },
  { label: '2×', value: 2 },
  { label: '3×', value: 3 },
];
