import React, { memo, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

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

/** A shadcn dialog with the app's props: focus trap, Escape and outside click come from Radix. */
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, panelClassName = 'max-w-lg p-5 sm:p-8', busy }) => {
  const block = (event: Event) => busy && event.preventDefault();
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={block}
        onPointerDownOutside={block}
        aria-describedby={undefined}
        className={cn('max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl sm:max-w-none', panelClassName)}
      >
        <button
          type='button'
          onClick={onClose}
          disabled={busy}
          aria-label='Close dialog'
          className='absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:top-5 sm:right-5'
        >
          <X className='h-4.5 w-4.5' />
        </button>
        <HoldWhileClosing isOpen={isOpen}>
          <DialogTitle className='mb-1 pr-10 text-xl font-bold tracking-tight text-foreground sm:text-2xl'>{title}</DialogTitle>
          <div className='mt-4'>{children}</div>
        </HoldWhileClosing>
      </DialogContent>
    </Dialog>
  );
};

export default Modal;
