import React from 'react';
import { Icon } from '../core/Icon';

export function Input({ icon, trailing, invalid, className = '', style, ...rest }) {
  const cls = ['tw-field', icon ? 'tw-field--icon' : '', trailing ? 'tw-field--trail' : ''].join(' ');
  return (
    <span className={cls} style={style}>
      {icon && <span className="tw-field__icon"><Icon name={icon} size={14} /></span>}
      <input className={['tw-input', invalid ? 'is-invalid' : '', className].join(' ')} {...rest} />
      {trailing && <span className="tw-field__trail">{trailing}</span>}
    </span>
  );
}
