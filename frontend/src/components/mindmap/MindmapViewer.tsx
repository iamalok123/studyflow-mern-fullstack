import React, { useState } from 'react';
import toast from 'react-hot-toast';
import aiService from '../../services/aiService';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { mutate, Query, useResource } from '../../lib/resource';
import type { IDocumentItem, IMindmap } from '../../types/models';
import MindmapPanel from './MindmapPanel';

interface MindmapViewerProps {
  documentId: string;
  initialMindmap?: IMindmap | null;
}

const savedMindmap = (documentId: string): Query<IMindmap | null> => ({
  key: `mindmap:${documentId}`,
  fetch: async () => (await aiService.getMindmap(documentId))?.mindmap ?? null,
});

const MindmapViewer: React.FC<MindmapViewerProps> = ({ documentId, initialMindmap = null }) => {
  const [generated, setGenerated] = useState<IMindmap | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');
  const known = generated ?? (initialMindmap?.title ? initialMindmap : null);
  const saved = useResource(known ? null : savedMindmap(documentId));
  const mindmap = known ?? (saved.data?.title ? saved.data : null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerateError('');
    try {
      const data = await aiService.generateMindmap(documentId);
      const next = data?.mindmap ?? null;
      setGenerated(next);
      mutate<IDocumentItem>(queries.document(documentId).key, (current) => ({ ...current, mindmap: next }));
      toast.success('Mindmap generated');
    } catch (error) {
      const message = errorMessage(error, 'Failed to generate mindmap');
      setGenerateError(message);
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <MindmapPanel
      title="Document mindmap"
      description="The document's ideas as a map you can explore"
      mindmap={mindmap}
      isLoading={saved.isLoading}
      isGenerating={isGenerating}
      error={generateError || (saved.error ? errorMessage(saved.error, 'Failed to fetch saved mindmap') : '')}
      onGenerate={handleGenerate}
    />
  );
};

export default MindmapViewer;
