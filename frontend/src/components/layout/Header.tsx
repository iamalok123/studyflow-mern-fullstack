import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Search, UserRound } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '../../context/useAuth';
import ThemeToggle from '@/components/theme/ThemeToggle';
import FocusChip from '../focus/FocusChip';
import { activeNavItem } from './navigation';
import { preloadOnIntent } from './preloadOnIntent';
import { useLogout } from './Sidebar';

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
    <div className='flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground'>
      <section.icon className='hidden h-5 w-5 shrink-0 text-emerald-700 sm:block' strokeWidth={2.25} aria-hidden='true' />
      {pathname === section.path
        ? <span className='truncate'>{section.label}</span>
        : <Link to={section.path} {...preloadOnIntent(section.path)} className='truncate hover:text-emerald-700'>{section.label}</Link>}
    </div>
  );
};

const initials = (name?: string) => (name || 'U').slice(0, 2).toUpperCase();

/** Avatar button that opens the profile and log-out menu. */
const AccountMenu: React.FC = () => {
  const { user } = useAuth();
  const handleLogout = useLogout();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label='Account menu' className='press flex shrink-0 items-center gap-2.5 rounded-full p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 xl:pr-3 xl:hover:bg-secondary'>
        <Avatar className='h-9 w-9'>
          {user?.profileImage && <AvatarImage src={user.profileImage} alt='' referrerPolicy='no-referrer' />}
          <AvatarFallback className='bg-primary text-xs font-semibold text-primary-foreground'>{initials(user?.username)}</AvatarFallback>
        </Avatar>
        <span className='hidden max-w-36 truncate text-sm font-semibold text-foreground xl:inline'>{user?.username || 'User'}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' sideOffset={8} className='w-56 rounded-xl'>
        <DropdownMenuLabel className='grid gap-0.5'>
          <span className='truncate text-sm font-semibold text-foreground'>{user?.username || 'User'}</span>
          {user?.email && <span className='truncate text-xs font-normal text-muted-foreground'>{user.email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to='/profile' {...preloadOnIntent('/profile')}><UserRound /> Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleLogout}><LogOut /> Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const Header: React.FC<HeaderProps> = ({ onOpenMenu, onOpenSearch, onSearchIntent }) => {
  return (
    <header className='relative z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-xl sm:gap-3 sm:px-6'>
      <button
        type='button'
        onClick={onOpenMenu}
        aria-label='Open menu'
        className='press grid h-11 w-11 shrink-0 place-items-center rounded-xl text-foreground hover:bg-secondary md:hidden'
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
        className='press flex h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-muted-foreground shadow-xs hover:border-emerald-300 hover:text-foreground lg:w-64'
      >
        <Search className='h-4 w-4' strokeWidth={2.25} aria-hidden='true' />
        <span className='hidden flex-1 text-left lg:inline'>Search or jump to</span>
        <kbd className='hidden rounded-md border border-border bg-secondary px-1.5 py-0.5 font-sans text-xs font-semibold text-muted-foreground md:inline'>{shortcut}</kbd>
      </button>
      <FocusChip />
      <ThemeToggle className='hidden sm:grid' />
      <AccountMenu />
    </header>
  );
};

export default Header;
