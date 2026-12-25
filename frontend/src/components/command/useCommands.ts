import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, BrainCircuit, FileText, FileUp, Folder, FolderPlus, Play, Timer } from 'lucide-react';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import { startFocus, useFocusState } from '../focus/focusTimer';
import { NAV_ITEMS } from '../layout/navigation';
import type { Command } from './search';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Everything the palette can do. The lists come from the shared cache, so opening it is usually instant. */
export const useCommands = () => {
  const navigate = useNavigate();
  const documents = useResource(queries.documents());
  const workspaces = useResource(queries.workspaces());
  const decks = useResource(queries.decks());
  const quizzes = useResource(queries.quizzes());
  const timerIsIdle = useFocusState().status === 'idle';

  const commands = useMemo<Command[]>(() => {
    const go = (path: string) => () => navigate(path);
    const actions: Command[] = [
      { id: 'upload', group: 'Actions', label: 'Upload document', keywords: 'add new pdf file', icon: FileUp, run: go('/documents?new=1') },
      { id: 'workspace', group: 'Actions', label: 'New workspace', keywords: 'create folder', icon: FolderPlus, run: go('/workspaces?new=1') },
      { id: 'review', group: 'Actions', label: 'Start review', keywords: 'due flashcards daily study', icon: Play, run: go('/review') },
    ];
    if (timerIsIdle) {
      actions.push({ id: 'focus', group: 'Actions', label: 'Start focus session', keywords: 'pomodoro timer', icon: Timer, run: startFocus });
    }
    return [
      ...actions,
      ...NAV_ITEMS.map(({ path, label, icon }) => ({ id: `page:${path}`, group: 'Pages', label, icon, run: go(path) })),
      ...(documents.data ?? []).map((item) => ({
        id: `doc:${item._id}`, group: 'Documents', label: item.title, keywords: item.fileName, icon: FileText, run: go(`/documents/${item._id}`),
      })),
      ...(workspaces.data ?? []).map((item) => ({
        id: `ws:${item._id}`, group: 'Workspaces', label: item.title, hint: plural(item.documents?.length ?? 0, 'document'), icon: Folder, run: go(`/workspaces/${item._id}`),
      })),
      ...(decks.data ?? []).map((item) => ({
        id: `deck:${item._id}`, group: 'Flashcards', label: item.title, hint: plural(item.cardCount ?? 0, 'card'), icon: BookOpen, run: go(`/flashcards/set/${item._id}`),
      })),
      ...(quizzes.data ?? []).map((item) => ({
        id: `quiz:${item._id}`,
        group: 'Quizzes',
        label: item.title,
        hint: item.completedAt ? `Scored ${item.score}%` : 'Not taken yet',
        icon: BrainCircuit,
        run: go(item.completedAt ? `/quizzes/${item._id}/results` : `/quizzes/${item._id}`),
      })),
    ];
  }, [navigate, timerIsIdle, documents.data, workspaces.data, decks.data, quizzes.data]);

  return { commands, isLoading: [documents, workspaces, decks, quizzes].some((resource) => resource.isLoading) };
};
