import React from 'react';

export function Card({ title, actions, rounded, padded = true, children, style, className = '' }) {
  return (
    <section className={['tw-card', rounded ? 'tw-card--rounded' : '', className].join(' ')} style={style}>
      {(title || actions) && (
        <header className="tw-card__head">
          <span className="tw-label">{title}</span>
          {actions && <span className="tw-card__actions">{actions}</span>}
        </header>
      )}
      {padded ? <div className="tw-card__body">{children}</div> : children}
    </section>
  );
}
