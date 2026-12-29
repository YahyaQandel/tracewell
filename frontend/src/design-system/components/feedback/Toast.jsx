import React from 'react';
import { Icon } from '../core/Icon';
import { IconButton } from '../core/IconButton';

const GLYPH = { info: 'info', passed: 'circle-check', failed: 'circle-x', flaky: 'triangle-alert', running: 'loader-circle' };
const VAR = { info: 'var(--tw-running)', passed: 'var(--tw-pass)', failed: 'var(--tw-fail)', flaky: 'var(--tw-flaky)', running: 'var(--tw-running)' };

export function Toast({ tone = 'info', title, children, actions, onClose }) {
  return (
    <div className="tw-toast" role="status" style={{ '--s': VAR[tone] }}>
      <span className="tw-toast__icon"><Icon name={GLYPH[tone]} size={16} /></span>
      <div className="tw-toast__body">
        <span className="tw-toast__title">{title}</span>
        {children && <span className="tw-toast__text">{children}</span>}
        {actions && <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>{actions}</div>}
      </div>
      {onClose && <IconButton size="sm" label="Dismiss" onClick={onClose}><Icon name="x" size={14} /></IconButton>}
    </div>
  );
}
