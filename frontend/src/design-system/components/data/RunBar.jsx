import React from 'react';

const ORDER = ['passed', 'failed', 'flaky', 'skipped'];
const COLOR = { passed: 'var(--tw-pass)', failed: 'var(--tw-fail)', flaky: 'var(--tw-flaky)', skipped: 'var(--tw-skip)' };
const FG = { passed: 'var(--tw-pass)', failed: 'var(--tw-fail)', flaky: 'var(--tw-flaky)', skipped: 'var(--tw-skip-fg)' };

export function RunBar({ passed = 0, failed = 0, flaky = 0, skipped = 0, height = 6, legend = false }) {
  const v = { passed, failed, flaky, skipped };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <div className="tw-runbar" style={{ height }}>
        {ORDER.filter(function (k) { return v[k] > 0; }).map(function (k) {
          return <span key={k} title={v[k] + ' ' + k} style={{ flex: v[k], background: COLOR[k] }} />;
        })}
      </div>
      {legend && (
        <div className="tw-runbar__legend">
          {ORDER.map(function (k) { return <span key={k} style={{ color: FG[k] }}>{v[k]} {k}</span>; })}
        </div>
      )}
    </div>
  );
}
