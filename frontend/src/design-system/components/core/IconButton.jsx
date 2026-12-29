import React from 'react';

export function IconButton({ label, size = 'md', active, children, className = '', ...rest }) {
  const cls = ['tw-iconbtn', size === 'sm' ? 'tw-iconbtn--sm' : '', active ? 'is-active' : '', className].join(' ');
  return (
    <button type="button" className={cls} aria-label={label} title={label} {...rest}>{children}</button>
  );
}
