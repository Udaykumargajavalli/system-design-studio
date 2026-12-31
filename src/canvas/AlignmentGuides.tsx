import React from 'react';
import { useViewport } from '@xyflow/react';
import type { AlignmentGuide } from '../types/architecture';

interface AlignmentGuidesProps {
  guides: AlignmentGuide[];
}

export const AlignmentGuides: React.FC<AlignmentGuidesProps> = React.memo(({ guides }) => {
  const { x, y, zoom } = useViewport();
  if (guides.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-30">
      {guides.map((guide, i) => {
        if (guide.orientation === 'vertical') {
          const left = guide.position * zoom + x;
          return (
            <div
              key={`v-${i}`}
              className="absolute top-0 bottom-0"
              style={{
                left,
                width: 1,
                backgroundColor: 'rgba(56, 189, 248, 0.85)',
                boxShadow: '0 0 6px rgba(56, 189, 248, 0.5)',
              }}
            />
          );
        }
        const top = guide.position * zoom + y;
        return (
          <div
            key={`h-${i}`}
            className="absolute left-0 right-0"
            style={{
              top,
              height: 1,
              backgroundColor: 'rgba(56, 189, 248, 0.85)',
              boxShadow: '0 0 6px rgba(56, 189, 248, 0.5)',
            }}
          />
        );
      })}
    </div>
  );
});

AlignmentGuides.displayName = 'AlignmentGuides';
