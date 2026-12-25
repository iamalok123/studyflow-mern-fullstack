import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import type { IWorkspaceItem } from '../../types/models';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { Skeleton } from '../ui/Skeleton';
import DocumentPicker from './DocumentPicker';

const COLOR_OPTIONS = [
  { label: 'Emerald', hex: '#10B981' },
  { label: 'Indigo', hex: '#6366F1' },
  { label: 'Amber', hex: '#F59E0B' },
  { label: 'Rose', hex: '#F43F5E' },
  { label: 'Purple', hex: '#8B5CF6' },
  { label: 'Cyan', hex: '#06B6D4' },
];

const LABEL = 'mb-1.5 block text-sm font-bold text-slate-800';

export interface WorkspaceFormData {
  title: string;
  description: string;
  color: string;
  documentIds: string[];
}

interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: WorkspaceFormData) => Promise<void> | void;
  initialData?: IWorkspaceItem | null;
}

// Mounted each time the dialog opens, so its fields always start from the current workspace.
const WorkspaceForm: React.FC<Omit<CreateWorkspaceModalProps, 'isOpen'>> = ({ onClose, onSubmit, initialData }) => {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [color, setColor] = useState(initialData?.color || '#10B981');
  const [documentIds, setDocumentIds] = useState<string[]>(() =>
    (initialData?.documents ?? []).map((item) => (typeof item === 'object' ? item._id : item))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { data: documents, isLoading } = useResource(initialData ? null : queries.documents());

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Please enter a workspace title.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), color, documentIds });
      onClose();
    } catch (problem) {
      setError(errorMessage(problem, 'Failed to save workspace.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      {error && <p role='alert' className='rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800'>{error}</p>}

      <label className='block'>
        <span className={LABEL}>Title</span>
        <input
          data-autofocus
          type='text'
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder='e.g. Biology, semester 1'
          className='app-input h-11 rounded-xl px-4'
          required
        />
      </label>

      <label className='block'>
        <span className={LABEL}>Description <span className='font-medium text-slate-600'>(optional)</span></span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder='What are you studying for?'
          rows={2}
          className='app-input resize-none rounded-xl px-4 py-2.5'
        />
      </label>

      <fieldset>
        <legend className={LABEL}>Colour</legend>
        <div className='flex flex-wrap gap-3'>
          {COLOR_OPTIONS.map(({ label, hex }) => (
            <button
              key={hex}
              type='button'
              onClick={() => setColor(hex)}
              aria-label={label}
              aria-pressed={color === hex}
              className={`press grid h-10 w-10 place-items-center rounded-full ${color === hex ? 'ring-2 ring-slate-950 ring-offset-2' : ''}`}
              style={{ backgroundColor: hex }}
            >
              {color === hex && <Check className='pop h-5 w-5 text-slate-950' strokeWidth={3} aria-hidden='true' />}
            </button>
          ))}
        </div>
      </fieldset>

      {!initialData && (
        <fieldset>
          <legend className={LABEL}>Documents {documentIds.length > 0 && <span className='text-emerald-800'>({documentIds.length} selected)</span>}</legend>
          {isLoading ? (
            <Skeleton className='h-28 rounded-2xl' />
          ) : documents?.length ? (
            <DocumentPicker documents={documents} selected={documentIds} onChange={setDocumentIds} />
          ) : (
            <p className='rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600'>You have no documents yet. You can add them to this workspace later.</p>
          )}
        </fieldset>
      )}

      <div className='grid grid-cols-2 gap-3 pt-1'>
        <Button variant='secondary' onClick={onClose}>Cancel</Button>
        <Button type='submit' disabled={isSubmitting}>{isSubmitting ? 'Saving...' : initialData ? 'Save changes' : 'Create'}</Button>
      </div>
    </form>
  );
};

const CreateWorkspaceModal: React.FC<CreateWorkspaceModalProps> = ({ isOpen, initialData = null, ...props }) => (
  <Modal isOpen={isOpen} onClose={props.onClose} title={initialData ? 'Edit workspace' : 'Create a new workspace'}>
    <WorkspaceForm key={initialData?._id ?? 'new'} initialData={initialData} {...props} />
  </Modal>
);

export default CreateWorkspaceModal;
