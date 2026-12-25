import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import aiService from '../../services/aiService';
import type { AnswerOptions } from '../chat/ChatMessageRow';
import ChatPanel from '../chat/ChatPanel';
import type { ChatSource } from '../chat/useChatStream';

const STARTERS = [
  'What themes connect these documents?',
  'Where do these documents disagree?',
  'Make a study plan from all of them',
  'Ask me 5 questions to test me',
];

const chatSource = (workspaceId: string): ChatSource => ({
  loadHistory: () => aiService.getWorkspaceChatHistory(workspaceId),
  ask: (question, { onChunk, onCitations, signal, onStatus }) =>
    aiService.streamWorkspaceChat(workspaceId, question, onChunk, onCitations, signal, onStatus),
});

interface WorkspaceChatInterfaceProps {
  workspaceId: string;
  workspaceTitle?: string;
}

const WorkspaceChatInterface: React.FC<WorkspaceChatInterfaceProps> = ({ workspaceId, workspaceTitle }) => {
  const navigate = useNavigate();

  const answerOptions = useMemo<AnswerOptions>(
    () => ({
      subject: 'your documents',
      showTitles: true,
      findPage: (page, citations) => citations.find((citation) => citation.pageNumber === page && citation.documentId),
      onOpenSource: ({ documentId, pageNumber }) => {
        if (documentId) navigate(`/documents/${documentId}?tab=content&page=${pageNumber}`);
      },
    }),
    [navigate]
  );

  return (
    <ChatPanel
      key={workspaceId}
      source={chatSource(workspaceId)}
      answerOptions={answerOptions}
      placeholder="Ask a question across your documents..."
      intro={`Ask me anything about the documents in "${workspaceTitle || 'this workspace'}". I will search all of them and show the pages I used.`}
      starters={STARTERS}
    />
  );
};

export default WorkspaceChatInterface;
