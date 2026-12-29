import React from 'react';
import { Logo } from '../brand/Logo';

export function AppHeader({ crumbs = [], center, actions, onCrumb }) {
  return (
    <header className="tw-header">
      <Logo size={16} />
      {crumbs.length > 0 && (
        <nav className="tw-header__crumbs">
          {crumbs.map(function (c, i) {
            const last = i === crumbs.length - 1;
            return (
              <React.Fragment key={i}>
                <span className="tw-header__sep">/</span>
                <button className={'tw-header__crumb' + (last ? ' is-current' : '')} onClick={function () { !last && onCrumb && onCrumb(i); }}>{c}</button>
              </React.Fragment>
            );
          })}
        </nav>
      )}
      <div className="tw-header__center">{center}</div>
      <div className="tw-header__actions">{actions}</div>
    </header>
  );
}
