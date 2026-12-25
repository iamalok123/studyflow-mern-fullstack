import React, { useState } from 'react';
import toast from 'react-hot-toast';
import aiService from '../../services/aiService';
import MindmapPanel from '../mindmap/MindmapPanel';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { mutate } from '../../lib/resource';
import type { IWorkspaceItem } from '../../types/models';

interface WorkspaceMindmapProps {
  workspace: IWorkspaceItem;
  blockedReason?: string;
}

const WorkspaceMindmap: React.FC<WorkspaceMindmapProps> = ({ workspace, blockedReason }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const data = await aiService.workspaceGenerateMindmap(workspace._id);
      mutate<IWorkspaceItem>(queries.workspace(workspace._id).key, (current) => ({ ...current, mindmap: data?.mindmap ?? null }));
      toast.success('Mindmap generated');
    } catch (problem) {
      const message = errorMessage(problem, 'Failed to generate mindmap');
      setError(message);
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <MindmapPanel
      title="Workspace mindmap"
      description="How the ideas in your documents connect"
      mindmap={workspace.mindmap?.title ? workspace.mindmap : null}
      isGenerating={isGenerating}
      error={error}
      blockedReason={blockedReason}
      onGenerate={generate}
    />
  );
};

export default WorkspaceMindmap;
