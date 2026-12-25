import axiosInstance from '../utils/axiosInstance';
import { API_PATHS, buildApiUrl } from '../utils/apiPaths';
import { errorMessage } from '../lib/format';
import type { ICitation, StreamStage } from '../types/models';

type OnChunk = (text: string) => void;
type OnCitations = (citations: ICitation[]) => void;
type OnStatus = (stage: StreamStage) => void;

const post = async (path: string, body: object, failure: string) => {
  try {
    return (await axiosInstance.post(path, body)).data;
  } catch (error: any) {
    throw error.response?.data || { message: failure };
  }
};

const get = async (path: string, failure: string) => {
  try {
    return (await axiosInstance.get(path)).data?.data;
  } catch (error: any) {
    throw error.response?.data || { message: failure };
  }
};

const generateFlashcards = (documentId: string, options?: any) =>
  post(API_PATHS.AI.GENERATE_FLASHCARDS, { documentId, ...options }, 'Failed to generate flashcards');

const generateQuiz = (documentId: string, options?: any) =>
  post(API_PATHS.AI.GENERATE_QUIZ, { documentId, ...options }, 'Failed to generate quiz');

const generateMindmap = async (documentId: string) =>
  (await post(API_PATHS.AI.GENERATE_MINDMAP, { documentId }, 'Failed to generate mindmap'))?.data;

const getMindmap = (documentId: string) => get(API_PATHS.AI.GET_MINDMAP(documentId), 'Failed to fetch mindmap');

const generateSummary = async (documentId: string) =>
  (await post(API_PATHS.AI.GENERATE_SUMMARY, { documentId }, 'Failed to generate summary'))?.data;

const explainConcept = async (documentId: string, concept: string) =>
  (await post(API_PATHS.AI.EXPLAIN_CONCEPT, { documentId, concept }, 'Failed to explain concept'))?.data;

const getChatHistory = (documentId: string) =>
  get(API_PATHS.AI.GET_CHAT_HISTORY(documentId), 'Failed to fetch chat history');

const getWorkspaceChatHistory = (workspaceId: string) =>
  get(API_PATHS.AI.GET_WORKSPACE_CHAT_HISTORY(workspaceId), 'Failed to fetch workspace chat history');

const workspaceGenerateSummary = async (workspaceId: string) =>
  (await post(API_PATHS.AI.WORKSPACE_GENERATE_SUMMARY, { workspaceId }, 'Failed to generate workspace summary'))?.data;

const workspaceGenerateMindmap = async (workspaceId: string) =>
  (await post(API_PATHS.AI.WORKSPACE_GENERATE_MINDMAP, { workspaceId }, 'Failed to generate workspace mindmap'))?.data;

const getWorkspaceMindmap = (workspaceId: string) =>
  get(API_PATHS.AI.GET_WORKSPACE_MINDMAP(workspaceId), 'Failed to fetch workspace mindmap');

const workspaceGenerateFlashcards = (workspaceId: string, count?: number) =>
  post(API_PATHS.AI.WORKSPACE_GENERATE_FLASHCARDS, { workspaceId, count }, 'Failed to generate workspace flashcards');

const workspaceGenerateQuiz = (workspaceId: string, numQuestions?: number) =>
  post(API_PATHS.AI.WORKSPACE_GENERATE_QUIZ, { workspaceId, numQuestions }, 'Failed to generate workspace quiz');

/** fetch() skips the axios interceptors, so an expired session is handled here the same way. */
const endSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (window.location.pathname !== '/' && window.location.pathname !== '/login') {
    window.location.href = '/';
  }
};

const requestError = async (response: Response) => {
  if (response.status === 401) endSession();
  const body = await response.json().catch(() => null);
  return Object.assign(new Error(errorMessage(body, 'Streaming request failed')), { status: response.status });
};

const parseEvent = (data: string) => {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

const streamFetch = async (
  path: string,
  body: object,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) => {
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;

  /** Returns true once the server says the answer is complete. */
  const handleLine = (line: string) => {
    if (!line.startsWith('data:')) return false;
    const data = line.slice(5).trim();
    if (data === '[DONE]') return true;
    const event = parseEvent(data);
    if (!event) return false;
    if (event.type === 'status' && event.stage) onStatus?.(event.stage);
    if (event.type === 'citations' && Array.isArray(event.citations)) onCitations?.(event.citations);
    if (event.text) onChunk(event.text);
    if (event.error) throw new Error(event.error);
    return false;
  };

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(buildApiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok) throw await requestError(response);
    if (!response.body) throw new Error('Response body is null');

    reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (!signal?.aborted) {
      const { done, value } = await reader.read();
      // A chunk can end mid-character or mid-line; the decoder and the buffer carry the rest over.
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = done ? '' : lines.pop() || '';
      if (lines.some(handleLine) || done) return;
    }
    await reader.cancel();
  } catch (error: any) {
    if (error?.name === 'AbortError' || signal?.aborted) return;
    reader?.cancel?.().catch(() => {});
    throw error;
  }
};

const streamChat = (
  documentId: string,
  question: string,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) => streamFetch(API_PATHS.AI.STREAM_CHAT, { documentId, question }, onChunk, onCitations, signal, onStatus);

const streamWorkspaceChat = (
  workspaceId: string,
  question: string,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) => streamFetch(API_PATHS.AI.WORKSPACE_STREAM_CHAT, { workspaceId, question }, onChunk, onCitations, signal, onStatus);

/** Older API versions have no streaming route here (404), so ask for the whole text instead. */
const orWhole = async (stream: Promise<void>, getWhole: () => Promise<string>, onChunk: OnChunk, signal?: AbortSignal) => {
  try {
    await stream;
  } catch (error: any) {
    if (error?.status !== 404) throw error;
    const text = await getWhole();
    if (text && !signal?.aborted) onChunk(text);
  }
};

const streamSummary = (
  documentId: string,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) =>
  orWhole(
    streamFetch(API_PATHS.AI.STREAM_SUMMARY, { documentId }, onChunk, onCitations, signal, onStatus),
    async () => (await generateSummary(documentId))?.summary,
    onChunk,
    signal
  );

const streamExplain = (
  documentId: string,
  concept: string,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) =>
  orWhole(
    streamFetch(API_PATHS.AI.STREAM_EXPLAIN, { documentId, concept }, onChunk, onCitations, signal, onStatus),
    async () => (await explainConcept(documentId, concept))?.explanation,
    onChunk,
    signal
  );

const streamWorkspaceSummary = (
  workspaceId: string,
  onChunk: OnChunk,
  onCitations?: OnCitations,
  signal?: AbortSignal,
  onStatus?: OnStatus
) =>
  orWhole(
    streamFetch(API_PATHS.AI.WORKSPACE_STREAM_SUMMARY, { workspaceId }, onChunk, onCitations, signal, onStatus),
    async () => (await workspaceGenerateSummary(workspaceId))?.summary,
    onChunk,
    signal
  );

const aiService = {
  generateFlashcards,
  generateQuiz,
  generateMindmap,
  getMindmap,
  generateSummary,
  streamSummary,
  streamChat,
  explainConcept,
  streamExplain,
  getChatHistory,
  streamWorkspaceChat,
  getWorkspaceChatHistory,
  workspaceGenerateSummary,
  streamWorkspaceSummary,
  workspaceGenerateMindmap,
  getWorkspaceMindmap,
  workspaceGenerateFlashcards,
  workspaceGenerateQuiz,
};

export default aiService;
