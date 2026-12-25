import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, User } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import FocusChip from '../focus/FocusChip';
import { activeNavItem } from './navigation';
import { preloadOnIntent } from './preloadOnIntent';

interface HeaderProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onSearchIntent: () => void;
}

const shortcut = /mac|iphone|ipad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K';

const PageContext: React.FC = () => {
  const { pathname } = useLocation();
  const section = activeNavItem(pathname);
  if (!section) return null;
  return (
    <div className='flex min-w-0 items-center gap-2 text-sm font-bold text-slate-950'>
      <section.icon className='hidden h-5 w-5 shrink-0 text-emerald-700 sm:block' strokeWidth={2.25} aria-hidden='true' />
      {pathname === section.path
        ? <span className='truncate'>{section.label}</span>
        : <Link to={section.path} {...preloadOnIntent(section.path)} className='truncate hover:text-emerald-700'>{section.label}</Link>}
    </div>
  );
};

const Header: React.FC<HeaderProps> = ({ onOpenMenu, onOpenSearch, onSearchIntent }) => {
  const { user } = useAuth();

  return (
    <header className='relative z-30 flex h-16 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white px-3 sm:gap-3 sm:px-6'>
      <button
        type='button'
        onClick={onOpenMenu}
        aria-label='Open menu'
        className='press grid h-11 w-11 shrink-0 place-items-center rounded-xl text-slate-700 hover:bg-emerald-50 md:hidden'
      >
        <Menu size={22} aria-hidden='true' />
      </button>
      <div className='min-w-0 flex-1'>
        <PageContext />
      </div>
      <button
        type='button'
        onClick={onOpenSearch}
        onMouseEnter={onSearchIntent}
        onFocus={onSearchIntent}
        aria-label='Search and commands'
        aria-keyshortcuts='Control+K Meta+K'
        className='press flex h-10 shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600 hover:border-emerald-300 hover:bg-white lg:w-64'
      >
        <Search className='h-4 w-4' strokeWidth={2.25} aria-hidden='true' />
        <span className='hidden flex-1 text-left lg:inline'>Search or jump to</span>
        <kbd className='hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-xs font-semibold text-slate-600 md:inline'>{shortcut}</kbd>
      </button>
      <FocusChip />
      <Link
        to='/profile'
        {...preloadOnIntent('/profile')}
        aria-label='View profile'
        className='press flex shrink-0 items-center gap-2.5 rounded-full p-0.5 xl:pr-3 xl:hover:bg-emerald-50'
      >
        <span className='grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-slate-950 text-white'>
          {user?.profileImage
            ? <img src={user.profileImage} alt='' className='h-full w-full object-cover' referrerPolicy='no-referrer' />
            : <User size={18} strokeWidth={2.25} aria-hidden='true' />}
        </span>
        <span className='hidden max-w-36 truncate text-sm font-bold text-slate-900 xl:inline'>{user?.username || 'User'}</span>
      </Link>
    </header>
  );
};

export default Header;
