import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import { activeNavItem, NAV_GROUPS } from './navigation';
import { preloadOnIntent } from './preloadOnIntent';
import { RailTip } from './RailTip';

// Rows have fixed heights, so the indicator's position is known without measuring the page.
const ROW = 44;
const HEADING = 32;

const offsetOf = (path: string | undefined) => {
  let offset = 0;
  for (const group of NAV_GROUPS) {
    offset += HEADING;
    for (const item of group.items) {
      if (item.path === path) return offset;
      offset += ROW;
    }
  }
  return null;
};

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ collapsed = false, onNavigate }) => {
  const { pathname } = useLocation();
  const { data } = useResource(queries.dashboard());
  const due = data?.overview?.dueFlashcards ?? 0;
  const activePath = activeNavItem(pathname)?.path;
  const offset = offsetOf(activePath);

  return (
    <nav aria-label='Main' className='relative'>
      <span
        aria-hidden='true'
        className={`absolute inset-x-0 top-0 h-10 rounded-xl bg-primary shadow-sm shadow-slate-950/10 transition-[transform,opacity] duration-300 ease-out-soft ${offset === null ? 'opacity-0' : ''}`}
        style={{ transform: `translateY(${offset ?? HEADING}px)` }}
      >
        <span className='absolute left-0 top-2.5 h-5 w-1 rounded-r-full bg-emerald-400' />
      </span>
      {NAV_GROUPS.map((group) => (
        <div key={group.title} role='group' aria-label={group.title}>
          <div className='flex h-8 items-end px-3 pb-1.5' aria-hidden='true'>
            {collapsed
              ? <span className='mb-1.5 h-px w-full bg-sidebar-border' />
              : <span className='text-xs font-semibold text-muted-foreground'>{group.title}</span>}
          </div>
          {group.items.map(({ path, label, icon: Icon }) => {
            const badge = path === '/review' && due > 0 ? due : 0;
            return (
              <RailTip key={path} label={label} show={collapsed}>
              <NavLink
                to={path}
                onClick={onNavigate}
                {...preloadOnIntent(path)}
                aria-label={badge ? `${label}, ${badge} due` : label}
                // A plain string: the tooltip's Slot would turn a className function into text.
                className={`group relative mb-1 flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200 ${collapsed ? 'justify-center' : ''} ${path === activePath ? 'text-white' : 'text-sidebar-foreground/80 hover:bg-secondary hover:text-foreground'}`}
              >
                <Icon size={19} strokeWidth={2} aria-hidden='true' className='shrink-0 transition-[scale] duration-200 group-hover:scale-110' />
                {!collapsed && <span className='flex-1 truncate'>{label}</span>}
                {badge > 0 && (
                  <span
                    className={`pop grid place-items-center rounded-full bg-brand-strong font-semibold tabular-nums text-white ${collapsed
                      ? 'absolute right-1.5 top-1.5 h-2.5 w-2.5 ring-2 ring-white'
                      : 'h-6 min-w-6 px-1.5 text-xs'}`}
                  >
                    {!collapsed && (badge > 99 ? '99+' : badge)}
                  </span>
                )}
              </NavLink>
              </RailTip>
            );
          })}
        </div>
      ))}
    </nav>
  );
};

export default SidebarNav;
