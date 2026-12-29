import React from 'react';

export function Tooltip({ content, placement = 'top', open, children }) {
  return (
    <span className={'tw-tip' + (placement === 'bottom' ? ' tw-tip--bottom' : '') + (open ? ' is-open' : '')}>
      {children}
      <span className="tw-tip__bubble" role="tooltip">{content}</span>
    </span>
  );
}
