import React from 'react';
import { Icon } from '../core/Icon';

export function Checkbox({ checked, indeterminate, onChange, label, disabled }) {
  const on = !!checked || !!indeterminate;
  return (
    <label className={['tw-check', on ? 'is-on' : '', disabled ? 'is-disabled' : ''].join(' ')}>
      <input type="checkbox" checked={!!checked} disabled={disabled} onChange={function (e) { onChange && onChange(e.target.checked); }} />
      <span className="tw-check__box">{indeterminate ? <Icon name="minus" size={12} strokeWidth={2.5} /> : checked ? <Icon name="check" size={12} strokeWidth={2.5} /> : null}</span>
      {label}
    </label>
  );
}
