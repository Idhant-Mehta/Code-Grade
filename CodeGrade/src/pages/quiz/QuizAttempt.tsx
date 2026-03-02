import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, ChevronLeft, ChevronRight, Flag, AlertTriangle, Loader2 } from 'lucide-react';
import { GlassCard, Button, Modal } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { getApiUrl } from '@/lib/api';
import toast from 'react-hot-toast';

interface QuizQuestion {
  id: string;
  type: string;
  question_text: string;
  code_snippet: string;
  options: { id?: string; text: string; isCorrect: boolean }[];
  points: number;
  order: number;
}

interface QuizData {
  id: string;
  title: string;
  duration: number;
  questions: QuizQuestion[];
}

export function QuizAttempt() {
  const navigate = useNavigate();
  const { id: quizId } = useParams<{ id: string }>();
  const { user } = useAuthStore();

  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [timer, setTimer] = useState(0);

  // Fetch quiz data and start attempt
  useEffect(() => {
    const initQuiz = async () => {
      if (!quizId || !user) return;
      setIsLoadingQuiz(true);
      try {
        // Fetch quiz with questions
        const quizRes = await fetch(getApiUrl(`/api/quizzes/${quizId}`));
        const quizData = await quizRes.json();

        if (!quizRes.ok || !quizData.success) {
          throw new Error(quizData.error || 'Failed to load quiz');
        }

        const sortedQuestions = (quizData.data.questions || []).sort(
          (a: QuizQuestion, b: QuizQuestion) => a.order - b.order
        );

        setQuiz({
          id: quizData.data.id,
          title: quizData.data.title,
          duration: quizData.data.duration,
          questions: sortedQuestions,
        });
        setTimer(quizData.data.duration * 60);

        // Start attempt
        const attemptRes = await fetch(getApiUrl('/api/attempts/start'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizId, studentId: user.id }),
        });
        const attemptData = await attemptRes.json();

        if (!attemptRes.ok || !attemptData.success) {
          toast.error(attemptData.error || 'Failed to start quiz');
          navigate('/quizzes');
          return;
        }

        setAttemptId(attemptData.data.id);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to load quiz');
        navigate('/quizzes');
      } finally {
        setIsLoadingQuiz(false);
      }
    };

    initQuiz();
  }, [quizId, user, navigate]);

  const questions = quiz?.questions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  // Timer countdown
  useEffect(() => {
    if (!quiz || isLoadingQuiz) return;

    const handleAutoSubmit = () => {
      toast.error('Time is up! Quiz auto-submitted.');
      handleSubmitInternal();
    };

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit();
          return 0;
        }
        if (prev === 60) {
          toast.error('Only 1 minute remaining!');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz, isLoadingQuiz]);

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: String(optionIndex),
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitInternal = async () => {
    if (!attemptId) {
      toast.error('No active quiz attempt');
      return;
    }

    setIsSubmitting(true);
    try {
      const answers = questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: selectedAnswers[q.id] || null,
        timeSpent: 0,
      }));

      const response = await fetch(getApiUrl(`/api/attempts/${attemptId}/submit`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit quiz');
      }

      toast.success(
        `Quiz submitted! Score: ${data.data.correctCount}/${data.data.totalQuestions} (${data.data.percentage}%) - Grade: ${data.data.grade}`
      );
      navigate('/quizzes');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setShowSubmitModal(false);
    await handleSubmitInternal();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Loading state
  if (isLoadingQuiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin mx-auto" />
          <p className="text-surface-600 dark:text-surface-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
        <GlassCard className="p-8 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">Quiz Not Found</h2>
          <p className="text-surface-600 dark:text-surface-400 mb-4">This quiz has no questions or could not be loaded.</p>
          <Button onClick={() => navigate('/quizzes')}>Back to Quizzes</Button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
      {/* Fixed Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-surface-700/50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-surface-900 dark:text-white">{quiz.title}</h1>
            <p className="text-sm text-surface-500 dark:text-surface-400">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <motion.div
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${
                timer <= 60 ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300' : 'bg-gray-100 dark:bg-surface-800 text-gray-700 dark:text-surface-200'
              }`}
              animate={timer <= 60 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: timer <= 60 ? Infinity : 0, duration: 1 }}
            >
              <Clock className="w-5 h-5" />
              <span className="font-mono font-bold">{formatTime(timer)}</span>
            </motion.div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowSubmitModal(true)}
            >
              <Flag className="w-4 h-4 mr-2" />
              Submit
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-100 dark:bg-surface-800">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-24 pb-32 px-4">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-8">
                  {/* Question */}
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium mb-4">
                      {currentQuestion.type.toUpperCase()} - {currentQuestion.points} points
                    </span>
                    <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-4">
                      {currentQuestion.question_text}
                    </h2>

                    {/* Code Snippet */}
                    {currentQuestion.code_snippet && (
                      <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto mb-6">
                        <pre className="text-sm text-gray-100 font-mono">
                          <code>{currentQuestion.code_snippet}</code>
                        </pre>
                      </div>
                    )}
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, idx) => {
                      const optionId = String(idx);
                      const isSelected = selectedAnswers[currentQuestion.id] === optionId;
                      return (
                        <motion.button
                          key={idx}
                          onClick={() => handleSelectAnswer(currentQuestion.id, idx)}
                          className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                            isSelected
                              ? 'bg-primary-100 dark:bg-primary-900/40 border-2 border-primary-500 text-primary-900 dark:text-primary-100'
                              : 'bg-white/50 dark:bg-surface-800/50 border-2 border-gray-100 dark:border-surface-700 hover:border-gray-200 dark:hover:border-surface-600 hover:bg-white dark:hover:bg-surface-800'
                          }`}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                        >
                          <div className="flex items-center space-x-4">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold ${
                                isSelected
                                  ? 'bg-primary-500 text-white'
                                  : 'bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-surface-300'
                              }`}
                            >
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="font-medium text-surface-900 dark:text-white">{option.text}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Question Navigator */}
          <GlassCard className="mt-6 p-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {questions.map((q, index) => {
                const isAnswered = selectedAnswers[q.id];
                const isCurrent = index === currentQuestionIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIndex(index)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                      isCurrent
                        ? 'bg-primary-500 text-white shadow-lg'
                        : isAnswered
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-gray-100 dark:bg-surface-800 text-gray-600 dark:text-surface-400 hover:bg-gray-200 dark:hover:bg-surface-700'
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Fixed Footer Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-t border-gray-200/50 dark:border-surface-700/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="secondary"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            <ChevronLeft className="w-5 h-5 mr-2" />
            Previous
          </Button>

          <p className="text-sm text-surface-500 dark:text-surface-400">
            {answeredCount} of {totalQuestions} answered
          </p>

          <Button
            onClick={handleNext}
            disabled={currentQuestionIndex === totalQuestions - 1}
          >
            Next
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Submit Quiz?"
        size="sm"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-amber-600" />
          </div>
          <p className="text-surface-600 dark:text-surface-300 mb-2">
            You have answered <strong>{answeredCount}</strong> out of{' '}
            <strong>{totalQuestions}</strong> questions.
          </p>
          {answeredCount < totalQuestions && (
            <p className="text-amber-600 text-sm mb-4">
              {totalQuestions - answeredCount} questions are unanswered!
            </p>
          )}
          <div className="flex space-x-3 mt-6">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowSubmitModal(false)}
            >
              Continue Quiz
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleSubmit}
              loading={isSubmitting}
            >
              Submit Now
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default QuizAttempt;
