import React, { useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { useDialogFocus } from '../layout/useDialogFocus';
import { Command, searchCommands } from './search';
import { useCommands } from './useCommands';

const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className='rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans font-semibold'>{children}</kbd>
);

const CommandPalette: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const panel = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const { commands, isLoading } = useCommands();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  useDialogFocus(panel, true, onClose);

  const groups = useMemo(() => searchCommands(commands, query, query.trim() ? 6 : 4), [commands, query]);
  const flat = groups.flatMap((group) => group.commands);
  // Follow the command, not its position, so results that arrive late do not move the selection.
  const active = flat.find((command) => command.id === activeId) ?? flat[0];
  const optionId = (command: Command) => `${baseId}-${command.id}`;

  const run = (command: Command) => {
    onClose();
    command.run();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing || !active) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      run(active);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = flat[(flat.indexOf(active) + step + flat.length) % flat.length];
      setActiveId(next.id);
      document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  };

  return createPortal(
    <div className='fixed inset-0 z-50 flex items-start justify-center p-3 pt-[8dvh] sm:pt-[14dvh]'>
      <div className='animate-in fade-in absolute inset-0 bg-slate-950/50 duration-150' onClick={onClose} aria-hidden='true' />
      <div
        ref={panel}
        role='dialog'
        aria-modal='true'
        aria-label='Search and commands'
        tabIndex={-1}
        className='app-panel animate-in fade-in zoom-in-95 slide-in-from-top-2 relative flex max-h-[70dvh] w-full max-w-xl flex-col overflow-hidden outline-none duration-200 ease-out-soft'
      >
        <div className='flex items-center gap-3 border-b border-slate-200 px-4'>
          <Search className='h-5 w-5 shrink-0 text-slate-500' aria-hidden='true' />
          <input
            data-autofocus
            type='text'
            role='combobox'
            aria-expanded='true'
            aria-controls={`${baseId}-list`}
            aria-activedescendant={active && optionId(active)}
            aria-autocomplete='list'
            aria-label='Search pages, actions and study material'
            autoComplete='off'
            spellCheck={false}
            placeholder='Search or type a command'
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveId(null);
            }}
            onKeyDown={handleKeyDown}
            className='h-14 min-w-0 flex-1 bg-transparent text-base font-medium text-slate-950 outline-none placeholder:text-slate-500'
          />
          <button type='button' onClick={onClose} className='rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-600 hover:text-slate-950'>
            Esc
          </button>
        </div>

        <div id={`${baseId}-list`} role='listbox' aria-label='Results' className='flex-1 overflow-y-auto overscroll-contain p-2'>
          {groups.map((group) => (
            <div key={group.name} role='group' aria-label={group.name} className='pb-2'>
              <p className='px-3 pb-1 pt-2 text-xs font-bold text-slate-500' aria-hidden='true'>{group.name}</p>
              {group.commands.map((command) => {
                const isActive = command === active;
                return (
                  <div
                    key={command.id}
                    id={optionId(command)}
                    role='option'
                    aria-selected={isActive}
                    onMouseMove={() => setActiveId(command.id)}
                    onClick={() => run(command)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-emerald-50 text-emerald-950' : 'text-slate-800'}`}
                  >
                    <command.icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-emerald-700' : 'text-slate-500'}`} aria-hidden='true' />
                    <span className='min-w-0 flex-1 truncate'>{command.label}</span>
                    {command.hint && <span className='shrink-0 text-xs font-medium text-slate-600'>{command.hint}</span>}
                    {isActive && <CornerDownLeft className='h-4 w-4 shrink-0 text-emerald-700' aria-hidden='true' />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <p role='status' className={flat.length ? 'sr-only' : 'px-4 pb-8 pt-4 text-center text-sm font-medium text-slate-600'}>
          {flat.length ? `${flat.length} results` : isLoading ? 'Loading your library...' : `Nothing matches "${query}"`}
        </p>
        <div className='hidden items-center gap-4 border-t border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 sm:flex' aria-hidden='true'>
          <span><Key>↑</Key> <Key>↓</Key> to move</span>
          <span><Key>Enter</Key> to open</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CommandPalette;
