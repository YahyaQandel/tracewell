import React from 'react';

export function Stat({ label, value, delta, trend, status, style }) {
  const s = status ? { '--s': 'var(--status-' + status + ')' } : null;
  return (
    <div className="tw-stat" style={Object.assign({}, s, style)}>
      <span className="tw-label">{label}</span>
      <span className="tw-stat__value">{value}</span>
      {delta != null && <span className={'tw-stat__delta' + (trend === 'good' ? ' is-good' : trend === 'bad' ? ' is-bad' : '')}>{delta}</span>}
    </div>
  );
}
