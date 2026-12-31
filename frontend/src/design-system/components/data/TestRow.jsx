import React from 'react';
import { StatusIcon } from '../core/StatusIcon';
import { Icon } from '../core/Icon';

export function TestRow({ title, status = 'passed', duration, retries, depth = 0, file, open, selected, onClick }) {
  const pad = 12 + depth * 16;
  return (
    <div className={'tw-testrow' + (file ? ' tw-testrow--file' : '') + (selected ? ' is-selected' : '')} style={{ paddingLeft: pad }} onClick={onClick} role="button" tabIndex={0}>
      {file ? <span style={{ color: 'var(--tw-fg-muted)', display: 'inline-flex' }}><Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} /></span> : <StatusIcon status={status} size={14} />}
      {file && <span style={{ color: 'var(--tw-syn-type)', display: 'inline-flex' }}><Icon name="file-code" size={14} /></span>}
      <span className="tw-testrow__title">{title}</span>
      {retries > 0 && <span className="tw-testrow__retry">retry ×{retries}</span>}
      {duration && <span className="tw-testrow__dur">{duration}</span>}
    </div>
  );
}
