import { create } from 'zustand';
import type { Quiz, QuizAttempt, StudentAnswer } from '@/types';

interface QuizState {
  currentQuiz: Quiz | null;
  currentAttempt: QuizAttempt | null;
  answers: Map<string, StudentAnswer>;
  timeRemaining: number;
  isSubmitting: boolean;
}

interface QuizActions {
  setCurrentQuiz: (quiz: Quiz | null) => void;
  startAttempt: (attempt: QuizAttempt) => void;
  setAnswer: (questionId: string, answer: StudentAnswer) => void;
  setTimeRemaining: (time: number) => void;
  submitQuiz: () => Promise<void>;
  resetQuiz: () => void;
}

type QuizStore = QuizState & QuizActions;

export const useQuizStore = create<QuizStore>((set, get) => ({
  // State
  currentQuiz: null,
  currentAttempt: null,
  answers: new Map(),
  timeRemaining: 0,
  isSubmitting: false,

  // Actions
  setCurrentQuiz: (quiz) => set({ currentQuiz: quiz }),

  startAttempt: (attempt) =>
    set({
      currentAttempt: attempt,
      answers: new Map(),
      timeRemaining: get().currentQuiz?.duration ? get().currentQuiz!.duration * 60 : 0,
    }),

  setAnswer: (questionId, answer) => {
    const answers = new Map(get().answers);
    answers.set(questionId, answer);
    set({ answers });
  },

  setTimeRemaining: (time) => set({ timeRemaining: time }),

  submitQuiz: async () => {
    set({ isSubmitting: true });
    try {
      const { currentAttempt, answers } = get();
      if (!currentAttempt) throw new Error('No active attempt');

      // Convert answers map to array
      const answersArray = Array.from(answers.values());

      // Calculate score
      const correctAnswers = answersArray.filter((a) => a.isCorrect).length;
      const totalQuestions = get().currentQuiz?.totalQuestions || 1;
      const percentage = Math.round((correctAnswers / totalQuestions) * 100);

      // This would be an API call in production
      console.log('Submitting quiz:', {
        attemptId: currentAttempt.id,
        answers: answersArray,
        score: correctAnswers,
        percentage,
      });

      // Reset state after submission
      set({
        isSubmitting: false,
        currentAttempt: { ...currentAttempt, isSubmitted: true },
      });
    } catch (error) {
      set({ isSubmitting: false });
      throw error;
    }
  },

  resetQuiz: () =>
    set({
      currentQuiz: null,
      currentAttempt: null,
      answers: new Map(),
      timeRemaining: 0,
      isSubmitting: false,
    }),
}));
