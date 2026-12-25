import React, { useState } from 'react';
import { FileText, FileUp, X } from 'lucide-react';
import { errorMessage, formatFileSize } from '../../lib/format';
import Button from '../common/Button';
import UploadSteps from './UploadSteps';
import { pdfProblem, UploadProgress } from './useDocumentUpload';

const titleFrom = (file: File | null) => file?.name.replace(/\.[^/.]+$/, '') ?? '';

interface UploadFormProps {
  progress: UploadProgress | null;
  onUpload: (file: File, title: string) => Promise<void>;
  onCancel: () => void;
  initialFile?: File | null;
}

const UploadForm: React.FC<UploadFormProps> = ({ progress, onUpload, onCancel, initialFile = null }) => {
  const [file, setFile] = useState(initialFile);
  const [title, setTitle] = useState(() => titleFrom(initialFile));
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const isUploading = progress !== null;

  const pickFile = (picked: File | undefined) => {
    if (!picked) return;
    const problem = pdfProblem(picked);
    setError(problem ?? '');
    if (problem) return;
    // Keep a title the user typed, but replace one that came from the previous file.
    if (!title.trim() || title === titleFrom(file)) setTitle(titleFrom(picked));
    setFile(picked);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isUploading) return;
    if (!file || !title.trim()) {
      setError('Choose a PDF and give it a title');
      return;
    }
    setError('');
    try {
      await onUpload(file, title);
    } catch (problem) {
      setError(errorMessage(problem, 'Failed to upload document'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      {file ? (
        <div className='flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3'>
          <span className='grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-doc text-white'>
            <FileText className='h-5 w-5' aria-hidden='true' />
          </span>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-bold text-slate-900'>{file.name}</p>
            <p className='text-xs font-medium text-slate-600'>{formatFileSize(file.size)}</p>
          </div>
          {!isUploading && (
            <button
              type='button'
              onClick={() => setFile(null)}
              aria-label='Remove file'
              className='grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-700'
            >
              <X className='h-4 w-4' aria-hidden='true' />
            </button>
          )}
        </div>
      ) : (
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragging(false);
            pickFile(event.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-600 ${isDragging
            ? 'border-emerald-600 bg-emerald-100'
            : 'border-emerald-300 bg-[#EEF6F2]/70 hover:border-emerald-500 hover:bg-emerald-50'}`}
        >
          <input
            type='file'
            accept='application/pdf,.pdf'
            className='sr-only'
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              // Allows the same file to be picked again after it was rejected or removed.
              event.target.value = '';
            }}
          />
          <FileUp className={`mb-3 h-8 w-8 text-emerald-700 transition-[translate] duration-300 ease-out-soft ${isDragging ? '-translate-y-1.5' : ''}`} aria-hidden='true' />
          <span className='text-sm font-bold text-slate-900'>{isDragging ? 'Drop it here' : 'Drop a PDF here, or click to choose'}</span>
          <span className='mt-1 text-xs font-medium text-slate-600'>PDF only, up to 10MB</span>
        </label>
      )}

      <label className='block'>
        <span className='mb-1.5 block text-sm font-bold text-slate-800'>Title</span>
        <input
          type='text'
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={isUploading}
          className='app-input h-11 rounded-xl px-4'
          placeholder='e.g. Organic Chemistry, chapter 4'
        />
      </label>

      {error && <p role='alert' className='rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800'>{error}</p>}
      {progress && <UploadSteps progress={progress} />}

      <div className='grid grid-cols-2 gap-3'>
        <Button variant='secondary' onClick={onCancel} disabled={isUploading}>Cancel</Button>
        <Button type='submit' disabled={isUploading || !file || !title.trim()}>{isUploading ? 'Uploading...' : 'Upload'}</Button>
      </div>
    </form>
  );
};

export default UploadForm;
