import React, { useState } from 'react';
import { BrainCircuit, Layers, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import aiService from '../../services/aiService';
import flashcardService from '../../services/flashcardService';
import quizService from '../../services/quizService';
import Button from '../common/Button';
import ConfirmDialog from '../common/ConfirmDialog';
import EmptyState from '../common/EmptyState';
import GenerateQuantityModal from '../common/GenerateQuantityModal';
import LoadError from '../common/LoadError';
import { optimisticRemove } from '../common/optimisticRemove';
import FlashcardSetCard from '../flashcards/FlashcardSetCard';
import QuizCard from '../quizzes/QuizCard';
import { CardGridSkeleton } from '../ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, useResource } from '../../lib/resource';

type Scope = 'document' | 'workspace';

const KINDS = {
  flashcards: {
    heading: 'Flashcards',
    subtitle: 'Cards you can review on a schedule',
    action: 'Generate Flashcards',
    icon: Layers,
    modalType: 'flashcard',
    query: { document: queries.documentDecks, workspace: queries.workspaceDecks },
    generate: {
      document: (id: string, count: number) => aiService.generateFlashcards(id, { count }),
      workspace: aiService.workspaceGenerateFlashcards,
    },
    remove: flashcardService.deleteFlashcardSet,
    affected: ['flashcards', 'review', 'dashboard'],
    noun: 'flashcard set',
    empty: 'No flashcards yet',
    generated: 'Flashcards generated',
  },
  quizzes: {
    heading: 'Quizzes',
    subtitle: 'Practice questions with explanations',
    action: 'Generate Quiz',
    icon: BrainCircuit,
    modalType: 'quiz',
    query: { document: queries.documentQuizzes, workspace: queries.workspaceQuizzes },
    generate: {
      document: (id: string, numQuestions: number) => aiService.generateQuiz(id, { numQuestions }),
      workspace: aiService.workspaceGenerateQuiz,
    },
    remove: quizService.deleteQuiz,
    affected: ['quizzes', 'dashboard'],
    noun: 'quiz',
    empty: 'No quizzes yet',
    generated: 'Quiz generated',
  },
};

interface StudyPanelProps {
  kind: keyof typeof KINDS;
  scope: Scope;
  /** The document's or workspace's id. */
  id: string;
  /** Why generating isn't possible yet. */
  blockedReason?: string;
}

/** The flashcards and quizzes tabs of a document or a workspace: list, generate and delete. */
const StudyPanel: React.FC<StudyPanelProps> = ({ kind, scope, id, blockedReason }) => {
  const config = KINDS[kind];
  const query = config.query[scope](id);
  const { data: items, error, isLoading, refresh } = useResource(query);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toDelete, setToDelete] = useState<any>(null);

  const handleGenerate = async (count: number) => {
    setGenerating(true);
    try {
      await config.generate[scope](id, count);
      invalidate(...config.affected);
      toast.success(config.generated);
      setIsGenerateOpen(false);
    } catch (problem) {
      toast.error(errorMessage(problem, `Failed to generate ${kind}`));
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await optimisticRemove(query.key, target, () => config.remove(target._id));
      invalidate(...config.affected);
      toast.success(`Deleted the ${config.noun}`);
    } catch (problem) {
      toast.error(errorMessage(problem, `Failed to delete the ${config.noun}`));
    }
  };

  const renderList = () => {
    if (isLoading) return <CardGridSkeleton count={3} height="h-40" />;
    if (!items) return <LoadError title={`Couldn't load your ${kind}`} error={error} onRetry={refresh} />;
    if (!items.length) {
      return (
        <EmptyState
          title={config.empty}
          description={blockedReason ?? `Generate ${kind} from ${scope === 'workspace' ? 'every document in this workspace' : 'this document'}.`}
          icon={config.icon}
          buttonText={blockedReason ? undefined : config.action}
          onActionClick={() => setIsGenerateOpen(true)}
        />
      );
    }
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <div key={item._id} className="rise *:h-full" style={{ '--i': index } as React.CSSProperties}>
            {kind === 'flashcards'
              ? <FlashcardSetCard flashcardSet={item} onDelete={setToDelete} context={scope} />
              : <QuizCard quiz={item} onDelete={setToDelete} context={scope} />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {!!items?.length && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-slate-950">{config.heading}</h3>
            <p className="text-sm text-slate-600">{config.subtitle}</p>
          </div>
          <Button onClick={() => setIsGenerateOpen(true)} disabled={Boolean(blockedReason)}>
            <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            {config.action}
          </Button>
        </div>
      )}

      {renderList()}

      <ConfirmDialog isOpen={Boolean(toDelete)} onClose={() => setToDelete(null)} onConfirm={handleDelete} title={`Delete this ${config.noun}?`} confirmText="Delete">
        Its study history goes with it. This can't be undone.
      </ConfirmDialog>
      <GenerateQuantityModal
        isOpen={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        onConfirm={handleGenerate}
        title={config.action}
        description={`Drawn from ${scope === 'workspace' ? 'all the documents in this workspace' : 'the whole document'}. Choose how many you want.`}
        type={config.modalType}
        generating={generating}
      />
    </div>
  );
};

export default StudyPanel;
