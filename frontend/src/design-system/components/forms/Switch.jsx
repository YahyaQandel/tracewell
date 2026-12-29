import React from 'react';

export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} disabled={disabled}
      className={'tw-switch' + (checked ? ' is-on' : '')} onClick={function () { onChange && onChange(!checked); }}>
      <span className="tw-switch__track"><span className="tw-switch__knob" /></span>
      {label}
    </button>
  );
}
