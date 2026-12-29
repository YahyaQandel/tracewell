import React from 'react';

export function SideNav({ children, footer }) {
  return (
    <aside className="tw-sidenav">
      <div style={{ flex: 1 }}>{children}</div>
      {footer}
    </aside>
  );
}

export function SideNavSection({ label, children }) {
  return (
    <div>
      {label && <div className="tw-label tw-sidenav__label">{label}</div>}
      {children}
    </div>
  );
}

export function NavItem({ icon, label, count, active, onClick }) {
  return (
    <button className={'tw-navitem' + (active ? ' is-active' : '')} onClick={onClick}>
      {icon}
      <span className="tw-navitem__label">{label}</span>
      {count != null && <span className="tw-navitem__count">{count}</span>}
    </button>
  );
}
