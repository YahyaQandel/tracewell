import React from 'react';

export function Button({ variant = 'primary', size = 'md', icon, iconRight, children, className = '', type = 'button', ...rest }) {
  const cls = ['tw-btn', 'tw-btn--' + variant, size !== 'md' ? 'tw-btn--' + size : '', className].join(' ');
  return (
    <button type={type} className={cls} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
}
