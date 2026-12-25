import React, { useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import Button from '../common/Button';
import Modal from '../common/Modal';
import UploadForm from '../documents/UploadForm';
import { useDocumentUpload } from '../documents/useDocumentUpload';
import { Skeleton } from '../ui/Skeleton';
import DocumentPicker from './DocumentPicker';

interface PickExistingProps {
  onClose: () => void;
  onAdd: (documentIds: string[]) => Promise<void> | void;
  existingDocIds: string[];
}

const PickExisting: React.FC<PickExistingProps> = ({ onClose, onAdd, existingDocIds }) => {
  const { data, error: loadError, isLoading } = useResource(queries.documents());
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const available = (data ?? []).filter((item) => !existingDocIds.includes(item._id));
  const needle = query.trim().toLowerCase();
  const visible = available.filter((item) => item.title?.toLowerCase().includes(needle) || item.fileName?.toLowerCase().includes(needle));
  const problem = error || (loadError && !data ? errorMessage(loadError, 'Failed to load documents.') : '');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await onAdd(selected);
      onClose();
    } catch (failure) {
      setError(errorMessage(failure, 'Failed to add documents.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      {problem && <p role='alert' className='rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800'>{problem}</p>}
      <div className='relative'>
        <Search className='pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500' aria-hidden='true' />
        <input
          type='search'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder='Search your documents'
          aria-label='Search your documents'
          className='app-input h-11 rounded-full pl-11 pr-4'
        />
      </div>
      {isLoading ? (
        <Skeleton className='h-56 rounded-2xl' />
      ) : visible.length ? (
        <DocumentPicker documents={visible} selected={selected} onChange={setSelected} />
      ) : !problem && (
        <p className='rounded-2xl border border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm font-medium text-slate-600'>
          {!data?.length
            ? 'You have no documents yet. Upload one to get started.'
            : available.length ? 'No documents match your search.' : 'All your documents are already in this workspace.'}
        </p>
      )}
      <div className='grid grid-cols-2 gap-3'>
        <Button variant='secondary' onClick={onClose} disabled={isSubmitting}>Cancel</Button>
        <Button type='submit' disabled={isSubmitting || !selected.length}>
          {isSubmitting ? 'Adding...' : selected.length ? `Add ${selected.length}` : 'Add'}
        </Button>
      </div>
    </form>
  );
};

interface AddDocumentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (documentIds: string[]) => Promise<void> | void;
  workspaceId: string;
  existingDocIds?: string[];
}

const NONE: string[] = [];

const AddDocumentsModal: React.FC<AddDocumentsModalProps> = ({ isOpen, onClose, onAdd, workspaceId, existingDocIds = NONE }) => {
  const [tab, setTab] = useState<'select' | 'upload'>('select');
  const [wasOpen, setWasOpen] = useState(isOpen);
  const { progress, isUploading, upload } = useDocumentUpload();

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setTab('select');
  }

  const handleUpload = async (file: File, title: string) => {
    const saved = await upload({ file, title, workspaceId });
    toast.success('New document uploaded and added to workspace');
    if (saved?.data?._id) await onAdd([saved.data._id]);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} busy={isUploading} title='Add documents'>
      <div className='mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1' role='group' aria-label='Where from'>
        {([['select', 'From my library'], ['upload', 'Upload a PDF']] as const).map(([value, label]) => (
          <button
            key={value}
            type='button'
            onClick={() => setTab(value)}
            disabled={isUploading}
            aria-pressed={tab === value}
            className={`h-10 rounded-xl text-sm font-bold transition-colors duration-200 ${tab === value ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'select'
        ? <PickExisting onClose={onClose} onAdd={onAdd} existingDocIds={existingDocIds} />
        : <UploadForm progress={progress} onUpload={handleUpload} onCancel={onClose} />}
    </Modal>
  );
};

export default AddDocumentsModal;
