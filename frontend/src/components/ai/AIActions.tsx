import React, { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText, Lightbulb } from 'lucide-react';
import aiService from '../../services/aiService';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import AnswerPanel from './AnswerPanel';
import { FinishedAnswer, useAnswerStream } from './useAnswerStream';

/** The API rejects longer concepts. */
const MAX_CONCEPT_LENGTH = 200;
const GENERAL_CONCEPTS = ['The main idea', 'The key terms', 'The most important example', 'Common mistakes'];

type Action = { kind: 'summary' } | { kind: 'explain'; concept: string };

const AIActions: React.FC = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: document } = useResource(queries.document(id));
  const { live, isStreaming, run, stop } = useAnswerStream();
  const [concept, setConcept] = useState('');
  const [action, setAction] = useState<Action | null>(null);
  const [answer, setAnswer] = useState<FinishedAnswer | null>(null);

  // The mindmap already names this document's topics, so offer those first.
  const topics = (document?.mindmap?.children ?? []).map((node) => node.title).filter(Boolean).slice(0, 6);
  const suggestions = topics.length ? topics : GENERAL_CONCEPTS;

  const start = async (next: Action) => {
    const finished = run(({ onChunk, onCitations, signal, onStatus }) =>
      next.kind === 'summary'
        ? aiService.streamSummary(id, onChunk, onCitations, signal, onStatus)
        : aiService.streamExplain(id, next.concept, onChunk, onCitations, signal, onStatus)
    );
    if (!finished) return;
    setAction(next);
    setAnswer(await finished);
  };

  const explain = (text: string) => {
    const trimmed = text.trim().slice(0, MAX_CONCEPT_LENGTH);
    if (trimmed) start({ kind: 'explain', concept: trimmed });
  };

  const resolvePage = useCallback(
    (page: number) => () => navigate(`/documents/${id}?tab=content&page=${page}`),
    [id, navigate]
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
        <div className="app-panel flex flex-col items-start p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-950">
            <FileText className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Summarize
          </h3>
          <p className="mt-1.5 mb-5 text-sm leading-relaxed text-slate-600">
            The overview, the key points and the takeaway from the whole document.
          </p>
          <button
            type="button"
            onClick={() => start({ kind: 'summary' })}
            disabled={isStreaming}
            className="app-primary-action mt-auto h-11"
          >
            Summarize document
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            explain(concept);
          }}
          className="app-panel p-5 sm:p-6"
        >
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-950">
            <Lightbulb className="h-5 w-5 text-amber-600" aria-hidden="true" />
            Explain a concept
          </h3>
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={concept}
              maxLength={MAX_CONCEPT_LENGTH}
              onChange={(event) => setConcept(event.target.value)}
              placeholder="Type any term or idea from the document"
              aria-label="Concept to explain"
              className="app-input h-11 min-w-0 flex-1 rounded-xl px-4 placeholder:text-slate-500"
            />
            <button type="submit" disabled={isStreaming || !concept.trim()} className="app-primary-action h-11 shrink-0">
              Explain
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={isStreaming}
                onClick={() => {
                  setConcept(suggestion);
                  explain(suggestion);
                }}
                className="press min-h-8 cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1 text-left text-xs font-bold text-slate-700 transition-colors hover:border-emerald-400 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </form>
      </div>

      {action && (
        <div className="rise">
          <AnswerPanel
            title={action.kind === 'summary' ? 'Summary' : action.concept}
            text={answer?.text ?? ''}
            outcome={answer?.outcome}
            error={answer?.error}
            live={isStreaming ? live : null}
            subject="your document"
            onStop={stop}
            onRegenerate={() => start(action)}
            resolvePage={resolvePage}
          />
        </div>
      )}
    </div>
  );
};

export default AIActions;
