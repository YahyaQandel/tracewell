import React from 'react';
import { Icon } from '../core/Icon';

export function Select({ options = [], value, onChange, style, ...rest }) {
  return (
    <span className="tw-field tw-field--select tw-field--trail" style={style}>
      <select className="tw-input" value={value} onChange={function (e) { onChange && onChange(e.target.value, e); }} {...rest}>
        {options.map(function (o) {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
      <span className="tw-field__trail"><Icon name="chevron-down" size={14} /></span>
    </span>
  );
}
