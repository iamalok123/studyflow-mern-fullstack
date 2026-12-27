import React, { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  confirmText: string;
  children: ReactNode;
}

/** Confirms a destructive action; Cancel gets focus first so Enter never deletes by accident. */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ isOpen, onClose, onConfirm, title, confirmText, children }) => (
  <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
    <AlertDialogContent className='rounded-2xl'>
      <AlertDialogHeader>
        <AlertDialogTitle className='text-lg font-bold'>{title}</AlertDialogTitle>
        <AlertDialogDescription className='leading-relaxed'>{children}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction
          onClick={onConfirm}
          className='bg-rose-600 text-white hover:bg-rose-700'
        >
          <Trash2 className='h-4 w-4' aria-hidden='true' />
          {confirmText}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default ConfirmDialog;
