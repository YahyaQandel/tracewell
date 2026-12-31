import React from 'react';
import { Icon } from './Icon';

const STATUS_GLYPH = { passed: 'check', failed: 'x', timedout: 'clock', flaky: 'rotate-ccw', skipped: 'minus', running: 'loader-circle' };

export function StatusIcon({ status = 'passed', size = 16, title }) {
  return (
    <span className={'tw-statusicon tw-s--' + status} title={title || status}>
      <Icon name={STATUS_GLYPH[status] || 'circle'} size={size} strokeWidth={2} />
    </span>
  );
}
