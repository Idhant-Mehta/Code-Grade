// ===========================================
// Type Definitions for CodeGrade Platform
// ===========================================

// User & Authentication Types
export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  rollNumber?: string; // For students
  fullName: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Quiz Types
export type ProgrammingLanguage = 'c' | 'cpp' | 'java' | 'python' | 'javascript';

export type QuestionType = 'mcq' | 'output' | 'trace' | 'error';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type Grade = 'A' | 'A-' | 'B-' | 'C' | 'E';

export interface QuizQuestion {
  id: string;
  quizId: string;
  type: QuestionType;
  language: ProgrammingLanguage;
  difficulty: DifficultyLevel;
  questionText: string;
  codeSnippet?: string;
  options: QuestionOption[];
  correctAnswer: string;
  explanation?: string;
  points: number;
  order: number;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  language: ProgrammingLanguage;
  createdBy: string;
  duration: number; // in minutes
  startTime: string;
  endTime: string;
  isActive: boolean;
  totalQuestions: number;
  totalPoints: number;
  gradingRules: GradingRules;
  assignedGroups: string[];
  createdAt: string;
  updatedAt: string;
}

export interface GradingRules {
  allAttempted: Grade;
  above90: Grade;
  above75: Grade;
  above60: Grade;
  below60: Grade;
}

// Quiz Attempt Types
export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  startedAt: string;
  submittedAt?: string;
  answers: StudentAnswer[];
  score: number;
  percentage: number;
  grade: Grade;
  timeTaken: number; // in seconds
  isSubmitted: boolean;
}

export interface StudentAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpent: number; // in seconds
}

// Analytics Types
export interface StudentAnalytics {
  studentId: string;
  totalQuizzes: number;
  averageScore: number;
  averagePercentage: number;
  gradeDistribution: Record<Grade, number>;
  topicAccuracy: TopicAccuracy[];
  strengths: string[];
  weaknesses: string[];
  improvementSuggestions: string[];
  progressOverTime: ProgressPoint[];
}

export interface TopicAccuracy {
  topic: string;
  language: ProgrammingLanguage;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
}

export interface ProgressPoint {
  date: string;
  score: number;
  quizTitle: string;
}

// Export Types
export interface ExportData {
  rollNumber: string;
  studentName: string;
  marks: number;
  grade: Grade;
  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  timeTaken: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Component Props Types
export interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}
