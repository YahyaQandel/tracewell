import React from 'react';

const STATUS_LABEL = { passed: 'passed', failed: 'failed', timedout: 'timed out', flaky: 'flaky', skipped: 'skipped', running: 'running' };

export function StatusBadge({ status = 'passed', count, label, variant = 'outline' }) {
  const cls = ['tw-status', 'tw-s--' + status, variant === 'soft' ? 'tw-status--soft' : '', variant === 'plain' ? 'tw-status--plain' : ''].join(' ');
  return (
    <span className={cls}>
      <span className="tw-status__dot" />
      {count != null && <b>{count}</b>}
      <span>{label != null ? label : STATUS_LABEL[status]}</span>
    </span>
  );
}
