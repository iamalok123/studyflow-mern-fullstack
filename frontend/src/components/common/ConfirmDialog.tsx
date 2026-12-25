import React, { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import Button from './Button';
import Modal from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  confirmText: string;
  children: ReactNode;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ isOpen, onClose, onConfirm, title, confirmText, children }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} panelClassName='max-w-md p-5 sm:p-8'>
    <p className='text-sm leading-relaxed text-slate-700'>{children}</p>
    <div className='mt-6 grid grid-cols-2 gap-3'>
      <Button variant='secondary' onClick={onClose} data-autofocus>Cancel</Button>
      <button
        type='button'
        onClick={onConfirm}
        className='press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700'
      >
        <Trash2 className='h-4 w-4' strokeWidth={2.25} aria-hidden='true' />
        {confirmText}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
