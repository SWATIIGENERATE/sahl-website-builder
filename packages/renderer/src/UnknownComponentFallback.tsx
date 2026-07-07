import React from 'react';

export const UnknownComponentFallback = (props: Record<string, unknown>) => {
  const section = props.section as Record<string, unknown> | undefined;
  const block = props.block as Record<string, unknown> | undefined;
  const typeStr = (props.type as string) || (section?.layout as string) || (block?.type as string) || 'unknown';
  
  return (
    <div style={{ padding: '1rem', border: '1px dashed red', color: 'red' }}>
      <strong>Warning:</strong> No component registered for type <code>{typeStr}</code>.
    </div>
  );
};
