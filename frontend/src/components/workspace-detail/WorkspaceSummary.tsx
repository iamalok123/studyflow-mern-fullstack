import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import aiService from '../../services/aiService';
import AnswerPanel from '../ai/AnswerPanel';
import { FinishedAnswer, useAnswerStream } from '../ai/useAnswerStream';
import EmptyState from '../common/EmptyState';
import { timeAgo } from '../../lib/format';
import { queries } from '../../lib/queries';
import { mutate } from '../../lib/resource';
import type { IWorkspaceItem } from '../../types/models';

interface WorkspaceSummaryProps {
  workspace: IWorkspaceItem;
  blockedReason?: string;
}

const WorkspaceSummary: React.FC<WorkspaceSummaryProps> = ({ workspace, blockedReason }) => {
  const { live, isStreaming, run, stop } = useAnswerStream();
  // Only a stopped or failed attempt is kept here; a finished one becomes the workspace's own summary.
  const [attempt, setAttempt] = useState<FinishedAnswer | null>(null);

  const generate = async () => {
    const finished = run(({ onChunk, onCitations, signal, onStatus }) =>
      aiService.streamWorkspaceSummary(workspace._id, onChunk, onCitations, signal, onStatus)
    );
    if (!finished) return;
    setAttempt(null);
    const answer = await finished;
    if (answer.outcome !== 'done') {
      setAttempt(answer);
      return;
    }
    mutate<IWorkspaceItem>(queries.workspace(workspace._id).key, (current) => ({
      ...current,
      summary: answer.text,
      summaryGeneratedAt: new Date().toISOString(),
    }));
  };

  if (!workspace.summary && !attempt && !isStreaming) {
    return (
      <EmptyState
        title="No summary yet"
        description={blockedReason ?? 'Get the key points across every document in this workspace, in one read.'}
        icon={FileText}
        buttonText={blockedReason ? undefined : 'Generate Summary'}
        onActionClick={generate}
      />
    );
  }

  return (
    <AnswerPanel
      title="Workspace summary"
      note={!attempt && workspace.summaryGeneratedAt ? `Written ${timeAgo(workspace.summaryGeneratedAt)}` : undefined}
      text={attempt ? attempt.text : (workspace.summary ?? '')}
      outcome={attempt?.outcome}
      error={attempt?.error}
      live={isStreaming ? live : null}
      subject="your documents"
      onStop={stop}
      onRegenerate={generate}
    />
  );
};

export default WorkspaceSummary;
