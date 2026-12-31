import React from 'react';
import { Handle, Position } from '@xyflow/react';

export const NodeHandles: React.FC = React.memo(() => {
  return (
    <>
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="arch-handle"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="arch-handle"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="arch-handle"
      />
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="arch-handle"
      />
    </>
  );
});

NodeHandles.displayName = 'NodeHandles';
