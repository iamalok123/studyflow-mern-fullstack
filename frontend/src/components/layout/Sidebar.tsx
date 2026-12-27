import React from 'react';
import { Link } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useAuth } from '../../context/useAuth';
import { clearFocus } from '../focus/focusTimer';
import { RailTip } from './RailTip';
import ThemeToggle from '@/components/theme/ThemeToggle';
import SidebarNav from './SidebarNav';

const FOOTER_BUTTON = 'flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-secondary hover:text-foreground';

export const useLogout = () => {
  const { logout } = useAuth();
  return () => {
    clearFocus();
    toast.success('Logged out successfully');
    logout();
  };
};

const LogoutButton: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => {
  const handleLogout = useLogout();
  return (
    <RailTip label='Log out' show={collapsed}>
      <button type='button' onClick={handleLogout} aria-label='Logout' className={cn(FOOTER_BUTTON, collapsed && 'justify-center')}>
        <LogOut size={19} aria-hidden='true' />
        {!collapsed && 'Log out'}
      </button>
    </RailTip>
  );
};

const Logo: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => (
  <span className='flex items-center gap-2.5 text-lg font-bold text-foreground'>
    <span className='grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary'><img src='/logo2.svg' alt='' className='h-5 w-5' /></span>
    {!collapsed && 'StudyFlow'}
  </span>
);

interface DesktopSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ collapsed, onToggle }) => (
  <aside className={cn('hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out-soft md:flex', collapsed ? 'w-18' : 'w-62')}>
    <Link to='/dashboard' aria-label='StudyFlow dashboard' className={cn('flex h-16 shrink-0 items-center', collapsed ? 'justify-center' : 'px-5')}>
      <Logo collapsed={collapsed} />
    </Link>
    <div className='flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4'>
      <SidebarNav collapsed={collapsed} />
    </div>
    <div className='shrink-0 space-y-1 border-t border-sidebar-border p-3'>
      <RailTip label='Expand sidebar' show={collapsed}>
        <button
          type='button'
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(FOOTER_BUTTON, collapsed && 'justify-center')}
        >
          {collapsed ? <PanelLeftOpen size={19} aria-hidden='true' /> : <PanelLeftClose size={19} aria-hidden='true' />}
          {!collapsed && 'Collapse'}
        </button>
      </RailTip>
      <LogoutButton collapsed={collapsed} />
    </div>
  </aside>
);

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

/** The phone menu: a shadcn sheet with the same links. */
export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => (
  <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <SheetContent side='left' className='flex w-72 max-w-[85vw] flex-col gap-0 bg-sidebar p-0'>
      <SheetTitle className='flex h-16 shrink-0 items-center px-5'><Logo /></SheetTitle>
      <SheetDescription className='sr-only'>Main menu</SheetDescription>
      <div className='flex-1 overflow-y-auto px-3 pb-4'>
        <SidebarNav onNavigate={onClose} />
      </div>
      <div className='flex shrink-0 items-center gap-2 border-t border-sidebar-border p-3'>
        <LogoutButton />
        <ThemeToggle />
      </div>
    </SheetContent>
  </Sheet>
);
