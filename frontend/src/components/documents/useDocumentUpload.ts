import { useState } from 'react';
import toast from 'react-hot-toast';
import { invalidate } from '../../lib/resource';
import documentService from '../../services/documentService';
import { extractPdfText } from '../../utils/pdfExtractor';

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_SCANNED_SIZE_BYTES = 15 * 1024 * 1024;

export type UploadStep = 'reading' | 'signing' | 'uploading' | 'saving';

export interface UploadProgress {
  step: UploadStep;
  percent: number;
  detail?: string;
}

export const pdfProblem = (file: File): string | null => {
  if (file.type !== 'application/pdf') return 'Please select a PDF file';
  if (file.size > MAX_PDF_SIZE_BYTES) return 'PDF file must be 10MB or smaller';
  return null;
};

/** Reads the PDF in the browser, stores it, then saves it to the API, which indexes the text. */
export const useDocumentUpload = () => {
  const [progress, setProgress] = useState<UploadProgress | null>(null);

  const upload = async ({ file, title, workspaceId }: { file: File; title: string; workspaceId?: string }) => {
    try {
      setProgress({ step: 'reading', percent: 0 });
      const { text, isLikelyScanned } = await extractPdfText(file, (current, total) => {
        setProgress({ step: 'reading', percent: Math.round((current / total) * 100), detail: `Page ${current} of ${total}` });
      });

      let attemptServerExtraction = false;
      if (isLikelyScanned) {
        if (file.size <= MAX_SCANNED_SIZE_BYTES) {
          attemptServerExtraction = true;
          toast('Scanned PDF detected. Server will attempt extraction.');
        } else {
          toast.error('Scanned PDFs over 15MB will be saved without AI features.', { duration: 5000 });
        }
      }

      setProgress({ step: 'signing', percent: 0 });
      const signature = await documentService.getUploadSignature();

      setProgress({ step: 'uploading', percent: 0 });
      const stored = await documentService.uploadToCloudinary(file, signature, (percent) => {
        setProgress({ step: 'uploading', percent });
      });

      setProgress({ step: 'saving', percent: 100 });
      const saved = await documentService.uploadDocument({
        title: title.trim(),
        cloudinaryUrl: stored.secure_url,
        cloudinaryPublicId: stored.public_id,
        fileSize: file.size,
        extractedText: text,
        attemptServerExtraction,
        fileName: file.name,
        ...(workspaceId && { workspaceId }),
      });

      invalidate('documents', 'dashboard');
      if (workspaceId) invalidate('workspaces', `workspace:${workspaceId}`);
      return saved;
    } finally {
      setProgress(null);
    }
  };

  return { progress, isUploading: progress !== null, upload };
};
