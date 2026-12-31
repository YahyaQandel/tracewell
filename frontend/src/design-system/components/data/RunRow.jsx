import React from 'react';
import { StatusIcon } from '../core/StatusIcon';
import { Tag } from '../core/Tag';
import { RunBar } from './RunBar';

export function RunRow({ id, title, status = 'passed', branch, commit, author, ago, duration, counts = {}, selected, onClick }) {
  return (
    <div className={'tw-runrow' + (selected ? ' is-selected' : '')} onClick={onClick} role="button" tabIndex={0}>
      <StatusIcon status={status} />
      <div style={{ minWidth: 0 }}>
        <div className="tw-runrow__title"><span style={{ color: 'var(--tw-fg-muted)' }}>#{id}</span> {title}</div>
        <div className="tw-runrow__meta">
          {branch && <Tag kind="branch">{branch}</Tag>}
          {commit && <Tag kind="commit">{commit}</Tag>}
          {author && <span>{author}</span>}
        </div>
      </div>
      <RunBar passed={counts.passed} failed={counts.failed} flaky={counts.flaky} skipped={counts.skipped} height={4} />
      <span className="tw-runrow__num">{duration}</span>
      <span className="tw-runrow__num">{ago}</span>
    </div>
  );
}
