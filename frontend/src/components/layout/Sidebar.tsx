import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/useAuth';
import { clearFocus } from '../focus/focusTimer';
import SidebarNav from './SidebarNav';
import { useDialogFocus } from './useDialogFocus';
import { usePresence } from './usePresence';

const FOOTER_BUTTON = 'flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-emerald-50 hover:text-emerald-800';

const LogoutButton: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => {
  const { logout } = useAuth();
  const handleLogout = () => {
    clearFocus();
    toast.success('Logged out successfully');
    logout();
  };
  return (
    <button type='button' onClick={handleLogout} title={collapsed ? 'Logout' : undefined} aria-label='Logout' className={`${FOOTER_BUTTON} ${collapsed ? 'justify-center' : ''}`}>
      <LogOut size={20} strokeWidth={2.25} aria-hidden='true' />
      {!collapsed && 'Logout'}
    </button>
  );
};

interface DesktopSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ collapsed, onToggle }) => (
  <aside className={`hidden shrink-0 flex-col border-r border-slate-200/80 bg-white md:flex ${collapsed ? 'w-18' : 'w-60'}`}>
    <Link to='/dashboard' aria-label='StudyFlow dashboard' className='flex h-16 shrink-0 items-center px-4'>
      {collapsed ? <img src='/logo2.svg' alt='' className='h-10 w-10' /> : <img src='/logo1.svg' alt='' className='h-11' />}
    </Link>
    <div className='flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4'>
      <SidebarNav collapsed={collapsed} />
    </div>
    <div className='shrink-0 space-y-1 border-t border-slate-200/70 p-3'>
      <button
        type='button'
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : undefined}
        className={`${FOOTER_BUTTON} ${collapsed ? 'justify-center' : ''}`}
      >
        {collapsed ? <PanelLeftOpen size={20} aria-hidden='true' /> : <PanelLeftClose size={20} aria-hidden='true' />}
        {!collapsed && 'Collapse'}
      </button>
      <LogoutButton collapsed={collapsed} />
    </div>
  </aside>
);

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const DrawerPanel: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const panel = useRef<HTMLDivElement>(null);
  useDialogFocus(panel, isOpen, onClose);

  return (
    <div className='fixed inset-0 z-50 md:hidden' inert={!isOpen}>
      <div
        className={`absolute inset-0 bg-slate-950/50 ${isOpen ? 'animate-in fade-in duration-200' : 'animate-out fade-out fill-mode-forwards duration-200'}`}
        onClick={onClose}
        aria-hidden='true'
      />
      <div
        ref={panel}
        role='dialog'
        aria-modal='true'
        aria-label='Menu'
        tabIndex={-1}
        className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl outline-none ${isOpen
          ? 'animate-in slide-in-from-left duration-300 ease-out-soft'
          : 'animate-out slide-out-to-left fill-mode-forwards duration-200'}`}
      >
        <div className='flex h-16 shrink-0 items-center justify-between pl-4 pr-3'>
          <img src='/logo1.svg' alt='StudyFlow' className='h-11' />
          <button type='button' onClick={onClose} aria-label='Close menu' className='grid h-11 w-11 place-items-center rounded-xl text-slate-600 hover:bg-emerald-50'>
            <X size={22} aria-hidden='true' />
          </button>
        </div>
        <div className='flex-1 overflow-y-auto px-3 pb-4'>
          <SidebarNav onNavigate={onClose} />
        </div>
        <div className='shrink-0 border-t border-slate-200/70 p-3'>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
};

export const MobileDrawer: React.FC<MobileDrawerProps> = (props) => {
  const mounted = usePresence(props.isOpen, 200);
  return mounted ? <DrawerPanel {...props} /> : null;
};
