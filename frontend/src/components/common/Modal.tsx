import React, { memo, ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useDialogFocus } from '../layout/useDialogFocus';
import { usePresence } from '../layout/usePresence';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  panelClassName?: string;
  /** While true the dialog cannot be dismissed, e.g. during an upload. */
  busy?: boolean;
}

// Callers often clear their data as they close, so keep showing the last open content during the exit animation.
const HoldWhileClosing = memo(
  ({ children }: { isOpen: boolean; children: ReactNode }) => <>{children}</>,
  (_, next) => !next.isOpen
);

let scrollLocks = 0;
const lockBodyScroll = () => {
  scrollLocks += 1;
  document.body.style.overflow = 'hidden';
  return () => {
    scrollLocks -= 1;
    if (!scrollLocks) document.body.style.overflow = '';
  };
};

const ModalPanel: React.FC<ModalProps> = ({ isOpen, onClose, title, children, panelClassName, busy }) => {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const dismiss = () => {
    if (!busy) onClose();
  };
  useDialogFocus(panel, isOpen, dismiss);
  useEffect(() => (isOpen ? lockBodyScroll() : undefined), [isOpen]);

  return (
    <div className='fixed inset-0 z-50 overflow-y-auto overscroll-contain' inert={!isOpen}>
      <div
        className={`fixed inset-0 bg-slate-950/50 ${isOpen ? 'animate-in fade-in duration-200' : 'animate-out fade-out fill-mode-forwards duration-150'}`}
        onClick={dismiss}
        aria-hidden='true'
      />
      <div className='pointer-events-none flex min-h-full items-center justify-center p-3 sm:p-6'>
        <div
          ref={panel}
          role='dialog'
          aria-modal='true'
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`app-panel pointer-events-auto relative w-full outline-none ${panelClassName} ${isOpen
            ? 'animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300 ease-out-soft'
            : 'animate-out fade-out zoom-out-95 fill-mode-forwards duration-150'}`}
        >
          <button
            type='button'
            onClick={dismiss}
            disabled={busy}
            aria-label='Close dialog'
            className='absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors duration-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 sm:top-6 sm:right-6'
          >
            <X className='h-5 w-5' strokeWidth={2} />
          </button>
          <HoldWhileClosing isOpen={isOpen}>
            <h2 id={titleId} className='mb-5 pr-10 text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>{title}</h2>
            {children}
          </HoldWhileClosing>
        </div>
      </div>
    </div>
  );
};

/** Rendered in a portal so an animated ancestor can never clip or offset it. */
const Modal: React.FC<ModalProps> = ({ panelClassName = 'max-w-lg p-5 sm:p-8', ...props }) => {
  const mounted = usePresence(props.isOpen);
  return mounted ? createPortal(<ModalPanel {...props} panelClassName={panelClassName} />, document.body) : null;
};

export default Modal;
