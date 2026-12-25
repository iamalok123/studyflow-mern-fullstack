import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import aiService from '../../services/aiService';
import type { AnswerOptions } from './ChatMessageRow';
import ChatPanel from './ChatPanel';
import type { ChatSource } from './useChatStream';

const STARTERS = [
  'Summarize the key ideas',
  'Explain the hardest part simply',
  'List the key terms with definitions',
  'Ask me 5 questions to test me',
];

const chatSource = (documentId: string): ChatSource => ({
  loadHistory: () => aiService.getChatHistory(documentId),
  ask: (question, { onChunk, onCitations, signal, onStatus }) =>
    aiService.streamChat(documentId, question, onChunk, onCitations, signal, onStatus),
});

const ChatInterface: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const answerOptions = useMemo<AnswerOptions>(
    () => ({
      subject: 'your document',
      showTitles: false,
      findPage: (pageNumber) => ({ pageNumber }),
      onOpenSource: ({ pageNumber }) => navigate(`/documents/${id}?tab=content&page=${pageNumber}`),
    }),
    [id, navigate]
  );

  return (
    <ChatPanel
      key={id}
      source={chatSource(id)}
      answerOptions={answerOptions}
      placeholder="Ask a question about this document..."
      intro="Ask me anything about your document. I will explain concepts, find examples and show the pages I used."
      starters={STARTERS}
    />
  );
};

export default ChatInterface;
