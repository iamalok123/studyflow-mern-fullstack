import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Star,
  Keyboard,
  CheckCircle2
} from 'lucide-react'
import toast from 'react-hot-toast'

import flashcardService from '../../services/flashcardService'
import aiService from '../../services/aiService'
import PageHeader from '../../components/common/PageHeader'
import Spinner from '../../components/common/Spinner'
import EmptyState from '../../components/common/EmptyState'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Modal from '../../components/common/Modal'
import GenerateQuantityModal from '../../components/common/GenerateQuantityModal'
import Flashcard from '../../components/flashcards/Flashcard'
import RatingBar from '../../components/flashcards/RatingBar'
import FilterPills from '../../components/ui/FilterPills'
import { Skeleton } from '../../components/ui/Skeleton'
import { invalidate } from '../../lib/resource'
import { isDue } from '../../lib/study'

type FilterMode = 'all' | 'due' | 'starred';

const SHORTCUTS = [
  ['Flip the card', 'Space'],
  ['Next card', '→', 'L'],
  ['Previous card', '←', 'H'],
  ['Rate Again, Hard, Good, Easy', '1', '2', '3', '4'],
  ['Star the card', 'S'],
  ['Show these shortcuts', '?'],
];

const FlashcardPage = () => {
  const { id: documentId, setId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fromContext = location.state?.from || 'sidebar';

  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [flashcardSets, setFlashcardSets] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterMode>('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

  const fetchFlashcards = useCallback(async () => {
    try {
      setLoading(true);
      if (setId) {
        const response = await flashcardService.getFlashcardSetById(setId);
        setFlashcardSets(response.data);
        setFlashcards(response.data?.cards || []);
      } else if (documentId) {
        const response = await flashcardService.getFlashcardsForDocument(documentId);
        const setObj = response.data[0] || null;
        setFlashcardSets(setObj);
        setFlashcards(setObj?.cards || []);
      }
    } catch (error) {
      console.error("Error fetching flashcards: ", error);
      toast.error("Failed to load flashcards");
    } finally {
      setLoading(false);
    }
  }, [documentId, setId]);

  useEffect(() => {
    fetchFlashcards();
  }, [fetchFlashcards]);

  // Filtered card list based on activeFilter
  const displayedCards = useMemo(() => {
    const now = Date.now();
    if (activeFilter === 'starred') {
      return flashcards.filter(c => c.isStarred);
    }
    if (activeFilter === 'due') {
      return flashcards.filter(c => isDue(c, now));
    }
    return flashcards;
  }, [flashcards, activeFilter]);
  // Rating or unstarring a card can shorten the filtered list, so keep the position inside it.
  const currentCardIndex = Math.max(0, Math.min(selectedIndex, displayedCards.length - 1));

  // Keep index within range when displayedCards changes
  useEffect(() => {
    setCurrentCardIndex((prev) => (prev >= displayedCards.length ? 0 : prev));
    setIsCardFlipped(false);
  }, [displayedCards.length]);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return flashcards.filter(c => isDue(c, now)).length;
  }, [flashcards]);

  const starredCount = useMemo(() => {
    return flashcards.filter(c => c.isStarred).length;
  }, [flashcards]);

  const handleConfirmGenerateFlashcards = async (count: number) => {
    try {
      setGenerating(true);
      await aiService.generateFlashcards(documentId, { count });
      await fetchFlashcards();
      invalidate('flashcards', 'review', 'dashboard');
      toast.success("Flashcards generated successfully");
      setIsGenerateModalOpen(false);
    } catch (error) {
      console.error("Error generating flashcards: ", error);
      toast.error("Failed to generate flashcards");
    } finally {
      setGenerating(false);
    }
  };

  const handleNextCard = useCallback(() => {
    if (displayedCards.length <= 1) return;
    setIsCardFlipped(false);
    setCurrentCardIndex((prev) => (prev + 1) % displayedCards.length);
  }, [displayedCards.length]);

  const handlePreviousCard = useCallback(() => {
    if (displayedCards.length <= 1) return;
    setIsCardFlipped(false);
    setCurrentCardIndex(prev => (prev - 1 + displayedCards.length) % displayedCards.length);
  }, [displayedCards.length]);

  // SM-2 Review Rating Handler
  const handleRateReview = useCallback(async (rating: 'again' | 'hard' | 'good' | 'easy') => {
    const currentCard = displayedCards[currentCardIndex];
    if (!currentCard || isSubmittingReview) return;

    try {
      setIsSubmittingReview(true);
      const res = await flashcardService.reviewFlashcard(currentCard._id, {
        rating,
        cardIndex: currentCardIndex,
      });

      const updatedCard = res?.card || {
        ...currentCard,
        reviewCount: (currentCard.reviewCount || 0) + 1,
        lastReviewed: new Date(),
      };

      setFlashcards(prev =>
        prev.map(c => c._id === currentCard._id ? { ...c, ...updatedCard } : c)
      );
      invalidate('flashcards', 'review', 'dashboard');

      const intervalDays = updatedCard.interval || 1;
      if (rating === 'again') {
        toast.success('You will see this card again tomorrow');
      } else {
        toast.success(`Next review in ${intervalDays} day${intervalDays > 1 ? 's' : ''}`);
      }

      // Flip back to question and move to next card
      setIsCardFlipped(false);
      // In the due view a rated card leaves the list, so the next one is already at this index.
      if (activeFilter !== 'due' && displayedCards.length > 1) {
        setCurrentCardIndex((currentCardIndex + 1) % displayedCards.length);
      }
    } catch (error) {
      console.error("Error submitting review: ", error);
      toast.error("Failed to record review");
    } finally {
      setIsSubmittingReview(false);
    }
  }, [displayedCards, currentCardIndex, isSubmittingReview, activeFilter]);

  const handleToggleStar = useCallback(async (cardId: string) => {
    try {
      await flashcardService.toggleStar(cardId);
      setFlashcards(prevFlashcards =>
        prevFlashcards.map(card =>
          card._id === cardId ? { ...card, isStarred: !card.isStarred } : card
        )
      );
      invalidate('flashcards');
    } catch (error) {
      console.error("Error starring flashcard: ", error);
      toast.error("Failed to star flashcard");
    }
  }, []);

  const backTarget = fromContext === 'workspace' && flashcardSets?.workspaceId
    ? `/workspaces/${flashcardSets.workspaceId._id || flashcardSets.workspaceId}`
    : fromContext === 'document' && flashcardSets?.documentId
      ? `/documents/${flashcardSets.documentId._id || flashcardSets.documentId}`
      : '/flashcards';

  const backLabel = fromContext === 'workspace' ? 'Back to Workspace' : fromContext === 'document' ? 'Back to Document' : 'Back to Flashcards';

  const handleDeleteFlashcardSet = async () => {
    try {
      setDeleting(true);
      await flashcardService.deleteFlashcardSet(flashcardSets._id);
      setIsDeleteModalOpen(false);
      invalidate('flashcards', 'review', 'dashboard');
      toast.success("Flashcard set deleted");
      navigate(backTarget);
    } catch (error) {
      console.error("Error deleting flashcard set: ", error);
      toast.error("Failed to delete flashcard set");
    } finally {
      setDeleting(false);
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input, textarea, or a modal is open
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        isGenerateModalOpen ||
        isDeleteModalOpen ||
        // A dialog from elsewhere, such as the command palette, owns the keyboard while open.
        (!isShortcutsModalOpen && document.querySelector('[aria-modal="true"]'))
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsCardFlipped(prev => !prev);
      } else if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handlePreviousCard();
      } else if (e.key === '1') {
        e.preventDefault();
        handleRateReview('again');
      } else if (e.key === '2') {
        e.preventDefault();
        handleRateReview('hard');
      } else if (e.key === '3') {
        e.preventDefault();
        handleRateReview('good');
      } else if (e.key === '4') {
        e.preventDefault();
        handleRateReview('easy');
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        const currentCard = displayedCards[currentCardIndex];
        if (currentCard) {
          handleToggleStar(currentCard._id);
        }
      } else if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsModalOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleNextCard,
    handlePreviousCard,
    handleRateReview,
    handleToggleStar,
    displayedCards,
    currentCardIndex,
    isGenerateModalOpen,
    isDeleteModalOpen,
    isShortcutsModalOpen,
  ]);

  const renderFlashcardContent = () => {
    if (loading) {
      return (
        <div className='mx-auto max-w-lg space-y-5' role='status' aria-label='Loading'>
          <Skeleton className='mx-auto h-11 w-80 max-w-full' />
          <Skeleton className='h-80 rounded-3xl' />
          <Skeleton className='h-24' />
        </div>
      );
    }

    if (flashcards.length === 0) {
      return (
        <EmptyState
          title="No Flashcards Yet"
          description="Generate flashcards from your document to start learning"
        />
      );
    }

    if (displayedCards.length === 0) {
      if (activeFilter === 'due') {
        return (
          <div className='flex flex-col items-center justify-center py-16 px-6 app-panel max-w-lg mx-auto text-center space-y-4'>
            <div className='w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm'>
              <CheckCircle2 className='w-9 h-9' />
            </div>
            <h3 className='text-xl font-bold text-slate-900'>All caught up!</h3>
            <p className='text-sm text-slate-600 max-w-sm'>
              You have reviewed all due cards in this set according to the SM-2 spaced repetition schedule. Great job!
            </p>
            <Button onClick={() => setActiveFilter('all')} variant='secondary'>
              Review All {flashcards.length} Cards
            </Button>
          </div>
        );
      }

      if (activeFilter === 'starred') {
        return (
          <div className='flex flex-col items-center justify-center py-16 px-6 app-panel max-w-lg mx-auto text-center space-y-4'>
            <div className='w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500 shadow-sm'>
              <Star className='w-9 h-9' />
            </div>
            <h3 className='text-xl font-bold text-slate-900'>No starred cards</h3>
            <p className='text-sm text-slate-600 max-w-sm'>
              Press <kbd className='px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-xs'>S</kbd> or click the star on any card to save it here for fast revision.
            </p>
            <Button onClick={() => setActiveFilter('all')} variant='secondary'>
              View All Cards
            </Button>
          </div>
        );
      }
    }

    const currentCard = displayedCards[currentCardIndex];

    return (
      <div className='flex flex-col items-center space-y-6'>
        <FilterPills
          label="Choose which cards to study"
          value={activeFilter}
          onChange={(filter) => {
            setActiveFilter(filter);
            setCurrentCardIndex(0);
          }}
          options={[
            { value: 'all', label: `All Cards (${flashcards.length})` },
            { value: 'due', label: `Due for Review (${dueCount})` },
            { value: 'starred', label: `Starred (${starredCount})` },
          ]}
        />

        {/* The Card */}
        <div key={currentCard._id} className='page-enter w-full max-w-lg'>
          <Flashcard
            flashcard={currentCard}
            onToggleStar={handleToggleStar}
            isFlipped={isCardFlipped}
            onFlip={() => setIsCardFlipped(prev => !prev)}
          />
        </div>

        {/* SM-2 Spaced Repetition Rating Panel */}
        <div className='w-full max-w-lg bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs'>
          <div className='flex items-center justify-between mb-2.5 px-1'>
            <span className='text-xs font-bold text-slate-700'>
              How well did you remember?
            </span>
            <span className='text-xs text-slate-600 font-medium'>
              {isCardFlipped ? 'Pick one to schedule it' : 'Flip to check first'}
            </span>
          </div>

          <RatingBar card={currentCard} onRate={handleRateReview} disabled={isSubmittingReview} />
        </div>

        {/* Navigation Bar */}
        <div className='flex items-center gap-4'>
          <Button
            onClick={handlePreviousCard}
            disabled={displayedCards.length <= 1}
            variant='secondary'
            title="Previous card (ArrowLeft or H)"
          >
            <ChevronLeft size={16} />
            Previous
          </Button>
          <span className='app-pill normal-case tracking-normal font-semibold'>
            {currentCardIndex + 1} / {displayedCards.length}
          </span>
          <Button
            onClick={handleNextCard}
            disabled={displayedCards.length <= 1}
            title="Next card (ArrowRight or L)"
          >
            Next
            <ChevronRight size={16} />
          </Button>
        </div>

        <p className='hidden text-xs font-medium text-slate-600 sm:block'>
          Space flips the card, 1 to 4 rates it, arrow keys move.
        </p>
      </div>
    );
  };

  return (
    <div className='app-page'>
      <div className='mb-4'>
        <Link
          to={backTarget}
          className='inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-emerald-700 transition-colors'
        >
          <ArrowLeft size={20} />
          {backLabel}
        </Link>
      </div>

      <PageHeader
        title={flashcardSets?.workspaceId?.title ? `Flashcards - ${flashcardSets.workspaceId.title}` : flashcardSets?.documentId?.title ? `Flashcards - ${flashcardSets.documentId.title}` : "Flashcards"}
      >
        <div className='flex gap-2'>
          <Button variant='secondary' onClick={() => setIsShortcutsModalOpen(true)} className='max-sm:hidden'>
            <Keyboard size={16} />
            Shortcuts
          </Button>
          {!loading &&
            (flashcards.length > 0 ? (
              <Button
                onClick={() => setIsDeleteModalOpen(true)}
                disabled={deleting}
                variant='secondary'
              >
                <Trash2 size={16} />
                Delete Set
              </Button>
            ) : (
              <Button
                onClick={() => setIsGenerateModalOpen(true)}
                disabled={generating}
              >
                {generating ? (
                  <Spinner inline className='h-4 w-4' />
                ) : (
                  <>
                    <Plus size={16} />
                    Generate Flashcards
                  </>
                )}
              </Button>
            ))
          }
        </div>
      </PageHeader>

      {renderFlashcardContent()}

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteFlashcardSet}
        title='Delete this flashcard set?'
        confirmText='Delete'
      >
        Its cards and review history go with it. This can't be undone.
      </ConfirmDialog>

      {/* Keyboard Shortcuts Modal */}
      <Modal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
        title="Keyboard Shortcuts"
      >
        <dl className='divide-y divide-slate-100 text-sm'>
          {SHORTCUTS.map(([action, ...keys]) => (
            <div key={action} className='flex items-center justify-between gap-4 py-2.5'>
              <dt className='font-semibold text-slate-800'>{action}</dt>
              <dd className='flex gap-1.5'>
                {keys.map((key) => (
                  <kbd key={key} className='min-w-7 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center font-sans text-xs font-bold text-slate-700'>{key}</kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Modal>

      <GenerateQuantityModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onConfirm={handleConfirmGenerateFlashcards}
        title="Generate Document Flashcards"
        description="Select how many flashcards you want to generate from this document."
        type="flashcard"
        defaultCount={5}
        generating={generating}
      />
    </div>
  )
}

export default FlashcardPage
