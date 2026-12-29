import React from 'react';
import { Icon } from './Icon';

const TAG_ICON = { branch: 'git-branch', commit: 'git-commit-horizontal', tag: 'tag', env: 'server' };

export function Tag({ kind = 'default', icon, children }) {
  const glyph = icon === undefined ? TAG_ICON[kind] : icon;
  return (
    <span className={'tw-tag tw-tag--' + kind}>
      {glyph ? <Icon name={glyph} size={12} /> : null}
      {children}
    </span>
  );
}
