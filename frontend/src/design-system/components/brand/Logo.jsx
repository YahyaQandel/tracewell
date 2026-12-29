import React from 'react';

const MARK = {
  dark:  ['var(--tw-mark-1)', 'var(--tw-mark-2)', 'var(--tw-mark-3)'],
  light: ['#0e8a72', '#3b3b3b', '#c4452f'],
  mono:  ['currentColor', 'currentColor', 'currentColor'],
};

export function Logo({ variant = 'full', theme = 'dark', size = 24, wordmarkColor, style, ...rest }) {
  const c = MARK[theme] || MARK.dark;
  const small = size <= 18;
  const h = small ? 12 : 9;
  const ys = small ? [10, 26, 42] : [12, 27, 42];
  const textColor = wordmarkColor || (theme === 'light' ? '#3b3b3b' : theme === 'mono' ? 'currentColor' : 'var(--tw-fg)');
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(size * 0.3), lineHeight: 1, ...style }} {...rest}>
      <svg width={size} height={size} viewBox="0 0 64 64" role={variant === 'mark' ? 'img' : undefined} aria-label={variant === 'mark' ? 'Tracewell' : undefined} aria-hidden={variant === 'full' ? true : undefined} style={{ flexShrink: 0 }}>
        <rect x="6" y={ys[0]} width="30" height={h} fill={c[0]} />
        <rect x="18" y={ys[1]} width="40" height={h} fill={c[1]} />
        <rect x="30" y={ys[2]} width="18" height={h} fill={c[2]} />
      </svg>
      {variant === 'full' && (
        <span style={{ fontFamily: 'var(--tw-font-mono)', fontWeight: 600, fontSize: Math.max(12, Math.round(size * 0.6)), letterSpacing: '-0.02em', color: textColor }}>tracewell</span>
      )}
    </span>
  );
}
