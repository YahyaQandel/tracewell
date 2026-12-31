import React from 'react';

export function Tabs({ tabs = [], value, onChange, variant = 'panel' }) {
  return (
    <div className={'tw-tabs' + (variant === 'editor' ? ' tw-tabs--editor' : '')} role="tablist">
      {tabs.map(function (t) {
        const tab = typeof t === 'string' ? { value: t, label: t } : t;
        return (
          <button key={tab.value} role="tab" aria-selected={tab.value === value} className={'tw-tab' + (tab.value === value ? ' is-active' : '')} onClick={function () { onChange && onChange(tab.value); }}>
            {tab.icon}
            {tab.label}
            {tab.count != null && <span className="tw-tab__count">{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
