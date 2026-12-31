import React from 'react';

export function StatusStrip({ left, right }) {
  return (
    <footer className="tw-strip">
      <div className="tw-strip__group">{left}</div>
      <div className="tw-strip__group">{right}</div>
    </footer>
  );
}

export function StatusStripItem({ icon, children, onClick, title }) {
  return <span className="tw-strip__item" onClick={onClick} title={title} style={onClick ? { cursor: 'pointer' } : null}>{icon}{children}</span>;
}
