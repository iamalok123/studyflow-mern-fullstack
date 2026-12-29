import React, { ElementType, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { Tabs as TabsRoot, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

/** Slides one highlight under the active tab, animating only its transform. */
const useSlidingIndicator = (activeTab: string) => {
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    const active = list?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!list || !indicator || !active) return;

    const place = () => {
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    };
    const from = indicator.getBoundingClientRect();
    const origin = list.getBoundingClientRect().left - list.scrollLeft;
    place();
    if (from.width && indicator.animate && !reducedMotion()) {
      indicator.animate(
        [{ transform: `translateX(${from.left - origin}px) scaleX(${from.width / Math.max(1, active.offsetWidth)})` }, { transform: `translateX(${active.offsetLeft}px)` }],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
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

/** shadcn tabs; tabs opened once stay mounted, so a running answer or a half-typed question survives switching. */
const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = '' }) => {
  const { listRef, indicatorRef } = useSlidingIndicator(activeTab);
  const [opened, setOpened] = useState([activeTab]);
  if (!opened.includes(activeTab)) setOpened([...opened, activeTab]);

  return (
    <TabsRoot value={activeTab} onValueChange={onChange} className={`w-full gap-0 ${className}`}>
      <div className='rounded-2xl border border-border bg-card p-1 shadow-xs'>
        <TabsList ref={listRef} className='relative flex h-auto w-full justify-start gap-1 overflow-x-auto bg-transparent p-0 [scrollbar-width:none]'>
          <span ref={indicatorRef} aria-hidden='true' className='absolute inset-y-0 left-0 w-0 origin-left rounded-xl bg-primary' />
          {tabs.map(({ name, label, icon: Icon, count, preload }) => (
            <TabsTrigger
              key={name}
              value={name}
              onPointerEnter={preload}
              onFocus={preload}
              className='group relative z-10 min-h-10 shrink-0 flex-none gap-2 rounded-xl border-0 px-3.5 text-sm font-semibold text-muted-foreground shadow-none! hover:text-foreground data-active:bg-transparent! data-active:text-primary-foreground dark:data-active:border-0 dark:data-active:text-primary-foreground lg:flex-1'
            >
              {Icon && <Icon className='h-4 w-4' strokeWidth={2.25} aria-hidden='true' />}
              {label}
              {count !== undefined && (
                <span className='min-w-5 rounded-full bg-muted px-1.5 text-center text-xs leading-5 text-foreground tabular-nums group-data-active:bg-white/20 group-data-active:text-white'>
                  {count}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs
        .filter((tab) => tab.name === activeTab || opened.includes(tab.name))
        .map((tab) => (
          <TabsContent key={tab.name} value={tab.name} forceMount hidden={tab.name !== activeTab} className='animate-in fade-in pt-4 duration-300 sm:pt-6'>
            {tab.content}
          </TabsContent>
        ))}
    </TabsRoot>
  );
};

export default Tabs;
