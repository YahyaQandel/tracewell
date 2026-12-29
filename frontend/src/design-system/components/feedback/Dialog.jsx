import React from 'react';
import { Icon } from '../core/Icon';
import { IconButton } from '../core/IconButton';

export function Dialog({ open = true, title, children, footer, onClose, inline, width }) {
  if (!open) return null;
  const box = (
    <div className="tw-dialog" role="dialog" aria-modal={!inline} style={width ? { width: width } : null} onClick={function (e) { e.stopPropagation(); }}>
      <div className="tw-dialog__head">
        <span>{title}</span>
        {onClose && <IconButton size="sm" label="Close" onClick={onClose}><Icon name="x" size={14} /></IconButton>}
      </div>
      <div className="tw-dialog__body">{children}</div>
      {footer && <div className="tw-dialog__foot">{footer}</div>}
    </div>
  );
  if (inline) return box;
  return <div className="tw-scrim" onClick={onClose}>{box}</div>;
}
