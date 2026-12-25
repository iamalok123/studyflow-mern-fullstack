import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FileUp, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import ListToolbar from '../../components/common/ListToolbar'
import LoadError from '../../components/common/LoadError'
import Modal from '../../components/common/Modal'
import PageHeader from '../../components/common/PageHeader'
import { optimisticRemove } from '../../components/common/optimisticRemove'
import DocumentCard from '../../components/documents/DocumentCard'
import UploadForm from '../../components/documents/UploadForm'
import { pdfProblem, useDocumentUpload } from '../../components/documents/useDocumentUpload'
import { CardGridSkeleton } from '../../components/ui/Skeleton'
import documentService from '../../services/documentService'
import { errorMessage } from '../../lib/format'
import { queries } from '../../lib/queries'
import { invalidate, useResource } from '../../lib/resource'
import type { IDocumentItem } from '../../types/models'

const STATUSES = ['All', 'Ready', 'Processing', 'Failed'] as const;
const time = (value?: string) => (value ? new Date(value).getTime() : 0);
const SORTS: Record<string, { label: string; compare: (a: IDocumentItem, b: IDocumentItem) => number }> = {
  opened: { label: 'Last opened', compare: (a, b) => time(b.lastAccessed) - time(a.lastAccessed) },
  newest: { label: 'Newest', compare: (a, b) => time(b.createdAt ?? b.uploadDate) - time(a.createdAt ?? a.uploadDate) },
  title: { label: 'Title A to Z', compare: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }) },
  size: { label: 'Largest', compare: (a, b) => (b.fileSize ?? 0) - (a.fileSize ?? 0) },
};
const sortOptions = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

const DocumentListPage = () => {
  const { data: documents = [], error, isLoading, refresh } = useResource(queries.documents());
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('opened');
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('All');
  const [toDelete, setToDelete] = useState<IDocumentItem | null>(null);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { progress, isUploading, upload } = useDocumentUpload();

  // Kept in the URL so the dashboard and the command palette can open the upload dialog directly.
  const isUploadOpen = params.has('new');
  const openUpload = (file: File | null = null) => {
    setDroppedFile(file);
    setParams({ new: '1' }, { replace: true });
  };
  const closeUpload = () => setParams({}, { replace: true });

  // An upload can outlive the page, and must not pull the user back to it when it finishes.
  const isMounted = useRef(false);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleUpload = async (file: File, title: string) => {
    await upload({ file, title });
    toast.success('Document uploaded successfully');
    if (isMounted.current) closeUpload();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (!file || isUploadOpen) return;
    const problem = pdfProblem(file);
    if (problem) toast.error(problem);
    else openUpload(file);
  };

  const handleDelete = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await optimisticRemove('documents', target, () => documentService.deleteDocument(target._id));
      toast.success(`${target.title} deleted`);
      invalidate('documents', 'dashboard', 'workspaces', 'workspace', 'flashcards', 'quizzes', 'review');
    } catch (problem) {
      toast.error(errorMessage(problem, 'Failed to delete document'));
    }
  };

  const needle = query.trim().toLowerCase();
  const visible = documents
    .filter((item) => status === 'All' || item.status === status)
    .filter((item) => !needle || item.title?.toLowerCase().includes(needle) || item.fileName?.toLowerCase().includes(needle))
    .sort(SORTS[sort].compare);
  const hasDocuments = documents.length > 0;

  return (
    <div
      className='app-page min-h-[75dvh]'
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      <PageHeader title='My Documents' subtitle='Drop a PDF anywhere on this page to add it to your library'>
        <Button onClick={() => openUpload()}>
          <Plus className='h-4 w-4' strokeWidth={2.5} aria-hidden='true' />
          Upload Document
        </Button>
      </PageHeader>

      {hasDocuments && (
        <ListToolbar query={query} onQueryChange={setQuery} placeholder='Search by title or file name' sort={sort} onSortChange={setSort} sortOptions={sortOptions}>
          <div className='flex gap-2 overflow-x-auto' role='group' aria-label='Filter by status'>
            {STATUSES.map((option) => {
              const count = option === 'All' ? documents.length : documents.filter((item) => item.status === option).length;
              if (!count && option !== status) return null;
              return (
                <button
                  key={option}
                  type='button'
                  onClick={() => setStatus(option)}
                  aria-pressed={status === option}
                  className={`press h-11 shrink-0 rounded-full border px-4 text-sm font-bold ${status === option ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}
                >
                  {option} <span className='tabular-nums opacity-80'>{count}</span>
                </button>
              );
            })}
          </div>
        </ListToolbar>
      )}

      {isLoading && <CardGridSkeleton height='h-60' />}
      {error && !hasDocuments && <LoadError title='Unable to load your documents' error={error} onRetry={refresh} />}
      {!isLoading && !error && !hasDocuments && (
        <EmptyState
          title='No Documents Uploaded'
          description='Upload your first PDF to chat with it, turn it into flashcards and test yourself with quizzes.'
          buttonText='Upload Document'
          onActionClick={() => openUpload()}
        />
      )}
      {hasDocuments && (visible.length ? (
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {visible.map((item, index) => (
            <DocumentCard key={item._id} document={item} index={index} onDelete={setToDelete} />
          ))}
        </div>
      ) : (
        <EmptyState
          title='No matching documents'
          description={needle ? `Nothing matches "${query}"${status === 'All' ? '' : ` in ${status}`}.` : `No documents are ${status.toLowerCase()} right now.`}
        />
      ))}

      {isDragging && !isUploadOpen && (
        <div className='animate-in fade-in pointer-events-none fixed inset-3 z-40 grid place-items-center rounded-2xl border-4 border-dashed border-emerald-600 bg-emerald-50/95 duration-150'>
          <p className='flex items-center gap-3 text-xl font-black text-emerald-900'>
            <FileUp className='h-7 w-7' aria-hidden='true' /> Drop your PDF to upload it
          </p>
        </div>
      )}

      <Modal isOpen={isUploadOpen} onClose={closeUpload} busy={isUploading} title='Upload a document'>
        <UploadForm progress={progress} onUpload={handleUpload} onCancel={closeUpload} initialFile={droppedFile} />
      </Modal>

      <ConfirmDialog isOpen={!!toDelete} onClose={() => setToDelete(null)} onConfirm={handleDelete} title='Delete this document?' confirmText='Delete'>
        <strong className='text-slate-950'>{toDelete?.title}</strong> and its flashcards, quizzes and chat will be deleted. This cannot be undone.
      </ConfirmDialog>
    </div>
  )
}

export default DocumentListPage
