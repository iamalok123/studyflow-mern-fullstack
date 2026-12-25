export interface IUser {
  _id: string;
  username: string;
  email: string;
  profileImage?: string;
  googleId?: string;
  authProvider?: "local" | "google";
  createdAt?: string;
  updatedAt?: string;
}

export interface IMindmapNode {
  title: string;
  children: IMindmapNode[];
}

export interface IMindmap {
  title: string;
  children: IMindmapNode[];
  generatedAt?: string;
  schemaVersion?: number;
}

export interface IChunk {
  _id?: string;
  content: string;
  pageNumber: number;
  chunkIndex: number;
}

export interface ICitation {
  pageNumber: number;
  documentTitle?: string;
  chunkIndex?: number;
  documentId?: string;
}

export interface IDocumentItem {
  _id: string;
  userId: string;
  title: string;
  fileName: string;
  filePath: string;
  cloudinaryPublicId?: string | null;
  fileSize: number;
  extractedText?: string;
  totalChunks?: number;
  vectorStatus?: "pending" | "indexed" | "failed" | "no_text";
  chunks?: IChunk[];
  uploadDate: string;
  lastAccessed: string;
  status: "Processing" | "Ready" | "Failed";
  mindmap?: IMindmap | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface IWorkspaceItem {
  _id: string;
  userId: string;
  title: string;
  description: string;
  color: string;
  documents: (string | IDocumentItem)[];
  summary?: string;
  summaryGeneratedAt?: string | null;
  mindmap?: IMindmap | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface IFlashcardCard {
  _id?: string;
  question: string;
  answer: string;
  difficulty: "Easy" | "Medium" | "Hard";
  lastReviewed?: string | null;
  reviewCount: number;
  isStarred: boolean;
}

export interface IFlashcardItem {
  _id: string;
  userId: string;
  documentId?: string | null;
  workspaceId?: string | null;
  title: string;
  cards: IFlashcardCard[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface IUserAnswer {
  questionIndex: number;
  selectedAnswer: string;
  isCorrect: boolean;
  answeredAt?: string;
}

export interface IQuizItem {
  _id: string;
  userId: string;
  documentId?: string | null;
  workspaceId?: string | null;
  title: string;
  questions: IQuizQuestion[];
  userAnswers: IUserAnswer[];
  score: number;
  totalQuestions: number;
  completedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface IChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  relevantChunks?: number[];
  sources?: string[];
  citations?: ICitation[];
}

export interface IActivityDay {
  /** UTC calendar day, YYYY-MM-DD */
  date: string;
  count: number;
}

export interface IScorePoint {
  _id: string;
  title: string;
  score: number;
  completedAt: string;
}

/** Fields after `studyStreak` are absent on older API versions, so read them defensively. */
export interface IDashboard {
  overview: {
    totalDocuments: number;
    totalFlashcardSets: number;
    totalFlashcards: number;
    reviewedFlashcards: number;
    starredFlashcards: number;
    totalQuizzes: number;
    completedQuizzes: number;
    averageScore: number;
    studyStreak: number;
    dueFlashcards?: number;
    masteredFlashcards?: number;
  };
  /** Last 84 days, oldest first, zero-filled. */
  activity?: IActivityDay[];
  /** Up to 12 most recent completed quizzes, oldest first. */
  scoreTrend?: IScorePoint[];
  focus?: { todayMinutes: number; weekMinutes: number };
  recentActivity: { documents: any[]; quizzes: any[] };
}

interface ISourceRef {
  _id: string;
  title: string;
}

export interface IDeckSummary {
  _id: string;
  title: string;
  documentId?: ISourceRef | null;
  workspaceId?: ISourceRef | null;
  cardCount: number;
  reviewedCount: number;
  starredCount: number;
  masteredCount: number;
  dueCount: number;
  createdAt: string;
}

export interface IQuizSummary {
  _id: string;
  title: string;
  documentId?: ISourceRef | null;
  workspaceId?: ISourceRef | null;
  score: number;
  totalQuestions: number;
  completedAt?: string | null;
  createdAt: string;
}

export interface IDueCard {
  _id: string;
  setId: string;
  setTitle: string;
  question: string;
  answer: string;
  difficulty: "Easy" | "Medium" | "Hard";
  isStarred: boolean;
  reviewCount: number;
  repetition: number;
  interval: number;
  easeFactor: number;
  nextReviewDate?: string | null;
}

export interface IDueReview {
  cards: IDueCard[];
  totalDue: number;
}

export type StreamStage = "searching" | "reading" | "writing";

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}
