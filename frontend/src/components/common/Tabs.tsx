import React, { ElementType, ReactNode, useId, useLayoutEffect, useRef, useState } from 'react';

export interface Tab {
  name: string;
  label: string;
  content: ReactNode;
  icon?: ElementType;
  count?: number;
  /** Loads the tab's code ahead of time, on hover or focus. */
  preload?: () => unknown;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (name: string) => void;
  className?: string;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;

/** Moves the indicator under the active tab, animating only its transform. */
const useSlidingIndicator = (activeTab: string) => {
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !indicator || !active) return;

    const place = () => {
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    };
    const from = indicator.getBoundingClientRect();
    const origin = list.getBoundingClientRect().left - list.scrollLeft;
    place();
    if (from.width && indicator.animate && !reducedMotion()) {
      const scale = from.width / Math.max(1, active.offsetWidth);
      indicator.animate(
        [{ transform: `translateX(${from.left - origin}px) scaleX(${scale})` }, { transform: `translateX(${active.offsetLeft}px)` }],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
    list.scrollTo?.({ left: active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(place);
    for (const tab of list.querySelectorAll('[role="tab"]')) observer.observe(tab);
    return () => observer.disconnect();
  }, [activeTab]);

  return { listRef, indicatorRef };
};

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = '' }) => {
  const id = useId();
  const { listRef, indicatorRef } = useSlidingIndicator(activeTab);
  // Opened tabs stay mounted, so a running answer, a scroll position or a half-typed question survives switching.
  const [opened, setOpened] = useState([activeTab]);
  if (!opened.includes(activeTab)) setOpened([...opened, activeTab]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const index = tabs.findIndex((tab) => tab.name === activeTab);
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(tabs[next].name);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus({ preventScroll: true });
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div
          ref={listRef}
          role="tablist"
          onKeyDown={handleKeyDown}
          className="relative flex gap-1 overflow-x-auto p-1 [scrollbar-width:none]"
        >
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="absolute inset-y-1 left-0 w-0 origin-left rounded-xl bg-slate-950"
          />
          {tabs.map(({ name, label, icon: Icon, count, preload }) => {
            const isActive = name === activeTab;
            return (
              <button
                key={name}
                type="button"
                role="tab"
                id={`${id}-tab-${name}`}
                aria-selected={isActive}
                aria-controls={opened.includes(name) ? `${id}-panel-${name}` : undefined}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onChange(name)}
                onPointerEnter={preload}
                onFocus={preload}
                className={`relative flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-bold whitespace-nowrap transition-colors duration-200 focus-visible:-outline-offset-2 lg:flex-1 ${
                  isActive ? 'text-white' : 'text-slate-700 hover:text-emerald-700'
                }`}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" strokeWidth={2.25} aria-hidden="true" />}
                {label}
                {count !== undefined && (
                  <span
                    className={`min-w-5 rounded-full px-1.5 text-center text-xs leading-5 tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {tabs
        .filter((tab) => tab.name === activeTab || opened.includes(tab.name))
        .map((tab) => (
          <div
            key={tab.name}
            role="tabpanel"
            id={`${id}-panel-${tab.name}`}
            aria-labelledby={`${id}-tab-${tab.name}`}
            hidden={tab.name !== activeTab}
            className="animate-in fade-in pt-4 duration-300 sm:pt-6"
          >
            {tab.content}
          </div>
        ))}
    </div>
  );
};

export default Tabs;
