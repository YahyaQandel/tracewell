import React from 'react';

/** Renders a Lucide icon by kebab-case name. Requires the Lucide UMD script on the page (window.lucide). */
export function Icon({ name, size = 16, strokeWidth = 1.5, style, ...rest }) {
  const L = typeof window !== 'undefined' ? window.lucide : null;
  const key = String(name || '').split('-').map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join('');
  let node = L && L.icons ? L.icons[key] : null;
  if (node && node[0] === 'svg') node = node[2];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: 'block', ...style }} {...rest}>
      {(node || []).map(function (n, i) { return React.createElement(n[0], Object.assign({}, n[1], { key: i })); })}
    </svg>
  );
}
