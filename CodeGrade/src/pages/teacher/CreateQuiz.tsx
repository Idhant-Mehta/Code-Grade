import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Clock,
  Save,
  Eye,
  Code,
  HelpCircle,
  AlertCircle,
  FileCode,
  Sparkles,
  Wand2,
  Loader2,
} from 'lucide-react';
import { GlassCard, Button, Input, Modal } from '@/components/ui';
import type { ProgrammingLanguage, QuestionType, DifficultyLevel, GradingRules } from '@/types';
import { generateQuestionsWithAI } from '@/lib/aiService';
import { getApiUrl } from '@/lib/api';
import toast from 'react-hot-toast';

interface QuestionForm {
  id: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  questionText: string;
  codeSnippet: string;
  options: { text: string; isCorrect: boolean }[];
  points: number;
}

const defaultQuestion: QuestionForm = {
  id: '',
  type: 'mcq',
  difficulty: 'medium',
  questionText: '',
  codeSnippet: '',
  options: [
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
  points: 5,
};

const questionTypes: { value: QuestionType; label: string; icon: React.ReactNode }[] = [
  { value: 'mcq', label: 'Multiple Choice', icon: <HelpCircle className="w-4 h-4" /> },
  { value: 'output', label: 'Output Based', icon: <Code className="w-4 h-4" /> },
  { value: 'trace', label: 'Code Tracing', icon: <FileCode className="w-4 h-4" /> },
  { value: 'error', label: 'Error Finding', icon: <AlertCircle className="w-4 h-4" /> },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function CreateQuiz() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [, setShowPreview] = useState(false);

  // AI Generation State
  const [showAIModal, setShowAIModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiConfig, setAiConfig] = useState({
    topic: '',
    difficulty: 'medium' as DifficultyLevel,
    questionType: 'mcq' as QuestionType,
    count: 5,
    apiKey: localStorage.getItem('gemini_api_key') || '',
  });

  // Quiz Details State
  const [quizDetails, setQuizDetails] = useState({
    title: '',
    description: '',
    language: 'python' as ProgrammingLanguage,
    duration: 30,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
  });

  // Questions State
  const [questions, setQuestions] = useState<QuestionForm[]>([
    { ...defaultQuestion, id: '1' },
  ]);

  // Grading Rules State
  const [gradingRules, setGradingRules] = useState<GradingRules>({
    allAttempted: 'A',
    above90: 'A-',
    above75: 'B-',
    above60: 'C',
    below60: 'E',
  });

  // AI Question Generation Handler
  const handleGenerateWithAI = async () => {
    if (!aiConfig.topic) {
      toast.error('Please enter a topic for the questions');
      return;
    }

    setIsGenerating(true);
    try {
      // Save API key for future use (if provided)
      if (aiConfig.apiKey) {
        localStorage.setItem('gemini_api_key', aiConfig.apiKey);
      }

      const generatedQuestions = await generateQuestionsWithAI(
        {
          language: quizDetails.language,
          topic: aiConfig.topic,
          difficulty: aiConfig.difficulty,
          questionType: aiConfig.questionType,
          count: aiConfig.count,
        },
        aiConfig.apiKey || undefined
      );

      // Convert to QuestionForm format with unique IDs
      const newQuestions: QuestionForm[] = generatedQuestions.map((q, index) => ({
        id: `ai-${Date.now()}-${index}`,
        type: q.type,
        difficulty: q.difficulty,
        questionText: q.questionText,
        codeSnippet: q.codeSnippet,
        options: q.options,
        points: q.points,
      }));

      // Add generated questions to existing ones (or replace if only default empty question)
      if (questions.length === 1 && !questions[0].questionText) {
        setQuestions(newQuestions);
      } else {
        setQuestions([...questions, ...newQuestions]);
      }

      toast.success(`Generated ${newQuestions.length} questions successfully!`);
      setShowAIModal(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate questions');
    } finally {
      setIsGenerating(false);
    }
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { ...defaultQuestion, id: Date.now().toString() },
    ]);
  };

  const removeQuestion = (id: string) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((q) => q.id !== id));
    }
  };

  const updateQuestion = (id: string, updates: Partial<QuestionForm>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  };

  const updateOption = (questionId: string, optionIndex: number, text: string) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptions = [...q.options];
          newOptions[optionIndex] = { ...newOptions[optionIndex], text };
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const setCorrectAnswer = (questionId: string, optionIndex: number) => {
    setQuestions(
      questions.map((q) => {
        if (q.id === questionId) {
          const newOptions = q.options.map((opt, idx) => ({
            ...opt,
            isCorrect: idx === optionIndex,
          }));
          return { ...q, options: newOptions };
        }
        return q;
      })
    );
  };

  const handleSubmit = async () => {
    // Validate
    if (!quizDetails.title) {
      toast.error('Please enter a quiz title');
      return;
    }

    const invalidQuestions = questions.filter(
      (q) => !q.questionText || !q.options.some((o) => o.isCorrect)
    );

    if (invalidQuestions.length > 0) {
      toast.error('Please complete all questions with correct answers');
      return;
    }

    try {
      const startTime = quizDetails.startDate && quizDetails.startTime
        ? new Date(`${quizDetails.startDate}T${quizDetails.startTime}`).toISOString()
        : new Date().toISOString();
      const endTime = quizDetails.endDate && quizDetails.endTime
        ? new Date(`${quizDetails.endDate}T${quizDetails.endTime}`).toISOString()
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const response = await fetch(getApiUrl('/api/quizzes'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: quizDetails.title,
          description: quizDetails.description,
          language: quizDetails.language,
          duration: quizDetails.duration,
          startTime,
          endTime,
          gradingRules,
          questions: questions.map((q) => ({
            type: q.type,
            difficulty: q.difficulty,
            questionText: q.questionText,
            codeSnippet: q.codeSnippet,
            options: q.options,
            points: q.points,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create quiz');
      }

      toast.success('Quiz created successfully!');
      navigate('/quizzes');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create quiz');
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 max-w-4xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-display-sm font-bold text-surface-900 dark:text-white mb-2">Create New Quiz</h1>
        <p className="text-xl text-surface-600 dark:text-surface-400">Design an engaging coding quiz for your students</p>
      </motion.div>

      {/* Progress Steps */}
      <motion.div variants={item}>
        <div className="flex items-center justify-center space-x-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <button
                onClick={() => setStep(s)}
                className={`w-10 h-10 rounded-full font-semibold transition-all ${
                  step === s
                    ? 'bg-primary-500 text-white shadow-lg'
                    : step > s
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gray-100 dark:bg-surface-800 text-gray-400 dark:text-surface-500'
                }`}
              >
                {s}
              </button>
              {s < 3 && (
                <div
                  className={`w-24 h-1 ${step > s ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-surface-700'}`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-center mt-2 space-x-20 text-sm">
          <span className={step === 1 ? 'text-primary-600 dark:text-primary-400 font-medium' : 'text-surface-500 dark:text-surface-400'}>
            Details
          </span>
          <span className={step === 2 ? 'text-primary-600 dark:text-primary-400 font-medium' : 'text-surface-500 dark:text-surface-400'}>
            Questions
          </span>
          <span className={step === 3 ? 'text-primary-600 dark:text-primary-400 font-medium' : 'text-surface-500 dark:text-surface-400'}>
            Settings
          </span>
        </div>
      </motion.div>

      {/* Step 1: Quiz Details */}
      {step === 1 && (
        <motion.div variants={item}>
          <GlassCard className="p-8">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Quiz Details</h2>
            <div className="space-y-6">
              <Input
                label="Quiz Title"
                placeholder="e.g., Python Fundamentals Quiz"
                value={quizDetails.title}
                onChange={(e) =>
                  setQuizDetails({ ...quizDetails, title: e.target.value })
                }
              />

              <div>
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                  Description
                </label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 backdrop-blur-sm border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows={3}
                  placeholder="Describe what this quiz covers..."
                  value={quizDetails.description}
                  onChange={(e) =>
                    setQuizDetails({ ...quizDetails, description: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                    Programming Language
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={quizDetails.language}
                    onChange={(e) =>
                      setQuizDetails({
                        ...quizDetails,
                        language: e.target.value as ProgrammingLanguage,
                      })
                    }
                  >
                    <option value="python">Python</option>
                    <option value="cpp">C++</option>
                    <option value="c">C</option>
                    <option value="java">Java</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </div>

                <Input
                  label="Duration (minutes)"
                  type="number"
                  min={5}
                  max={180}
                  value={quizDetails.duration}
                  onChange={(e) =>
                    setQuizDetails({
                      ...quizDetails,
                      duration: parseInt(e.target.value),
                    })
                  }
                  icon={<Clock className="w-5 h-5" />}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">
                    Start Date & Time
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="date"
                      value={quizDetails.startDate}
                      onChange={(e) =>
                        setQuizDetails({ ...quizDetails, startDate: e.target.value })
                      }
                    />
                    <Input
                      type="time"
                      value={quizDetails.startTime}
                      onChange={(e) =>
                        setQuizDetails({ ...quizDetails, startTime: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">
                    End Date & Time
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="date"
                      value={quizDetails.endDate}
                      onChange={(e) =>
                        setQuizDetails({ ...quizDetails, endDate: e.target.value })
                      }
                    />
                    <Input
                      type="time"
                      value={quizDetails.endTime}
                      onChange={(e) =>
                        setQuizDetails({ ...quizDetails, endTime: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <Button onClick={() => setStep(2)}>
                Next: Add Questions
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Step 2: Questions */}
      {step === 2 && (
        <motion.div variants={item} className="space-y-6">
          {/* AI Generation Button */}
          <GlassCard className="p-6 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 border-primary-200 dark:border-primary-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl shadow-glow">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-900 dark:text-white">AI Question Generator</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Let AI generate quiz questions based on your topic
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowAIModal(true)}
                className="flex items-center space-x-2"
              >
                <Wand2 className="w-5 h-5" />
                <span>Generate with AI</span>
              </Button>
            </div>
          </GlassCard>

          {questions.map((question, qIndex) => (
            <GlassCard key={question.id} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-surface-900 dark:text-white">Question {qIndex + 1}</h3>
                {questions.length > 1 && (
                  <button
                    onClick={() => removeQuestion(question.id)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Question Type & Difficulty */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                    Question Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {questionTypes.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => updateQuestion(question.id, { type: type.value })}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
                          question.type === type.value
                            ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-2 border-primary-500'
                            : 'bg-gray-50 dark:bg-surface-800 text-surface-600 dark:text-surface-400 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-surface-700'
                        }`}
                      >
                        {type.icon}
                        <span className="text-sm font-medium">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                    Difficulty
                  </label>
                  <div className="flex gap-2">
                    {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => updateQuestion(question.id, { difficulty: diff })}
                        className={`px-4 py-2 rounded-lg capitalize transition-all ${
                          question.difficulty === diff
                            ? diff === 'easy'
                              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-2 border-emerald-500'
                              : diff === 'medium'
                              ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-2 border-amber-500'
                              : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-2 border-red-500'
                            : 'bg-gray-50 dark:bg-surface-800 text-surface-600 dark:text-surface-400 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-surface-700'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Question Text */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                  Question
                </label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows={2}
                  placeholder="Enter your question..."
                  value={question.questionText}
                  onChange={(e) =>
                    updateQuestion(question.id, { questionText: e.target.value })
                  }
                />
              </div>

              {/* Code Snippet */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                  Code Snippet (Optional)
                </label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl bg-gray-900 text-gray-100 font-mono text-sm border border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows={4}
                  placeholder="# Enter code here..."
                  value={question.codeSnippet}
                  onChange={(e) =>
                    updateQuestion(question.id, { codeSnippet: e.target.value })
                  }
                />
              </div>

              {/* Options */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">
                  Options (Click to mark correct answer)
                </label>
                {question.options.map((option, oIndex) => (
                  <div key={oIndex} className="flex items-center space-x-3">
                    <button
                      onClick={() => setCorrectAnswer(question.id, oIndex)}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-semibold transition-all ${
                        option.isCorrect
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gray-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-gray-200 dark:hover:bg-surface-700'
                      }`}
                    >
                      {String.fromCharCode(65 + oIndex)}
                    </button>
                    <input
                      type="text"
                      className="flex-1 px-4 py-2 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                      value={option.text}
                      onChange={(e) => updateOption(question.id, oIndex, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              {/* Points */}
              <div className="mt-4">
                <Input
                  label="Points"
                  type="number"
                  min={1}
                  max={100}
                  value={question.points}
                  onChange={(e) =>
                    updateQuestion(question.id, { points: parseInt(e.target.value) })
                  }
                  className="w-32"
                />
              </div>
            </GlassCard>
          ))}

          {/* Add Question Button */}
          <motion.button
            onClick={addQuestion}
            className="w-full p-6 border-2 border-dashed border-gray-300 dark:border-surface-600 rounded-2xl text-surface-500 dark:text-surface-400 hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all flex items-center justify-center space-x-2"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Plus className="w-6 h-6" />
            <span className="font-medium">Add Another Question</span>
          </motion.button>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={() => setStep(3)}>
              Next: Grading Settings
            </Button>
          </div>
        </motion.div>
      )}

      {/* Step 3: Grading Settings */}
      {step === 3 && (
        <motion.div variants={item}>
          <GlassCard className="p-8">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Grading Rules</h2>
            <p className="text-surface-600 dark:text-surface-400 mb-6">
              Define the grading criteria for this quiz. Grades are assigned based on the
              percentage of correct answers.
            </p>

            <div className="space-y-4">
              {[
                { key: 'allAttempted', label: 'All questions attempted correctly', value: gradingRules.allAttempted },
                { key: 'above90', label: 'Score >= 90%', value: gradingRules.above90 },
                { key: 'above75', label: 'Score >= 75%', value: gradingRules.above75 },
                { key: 'above60', label: 'Score >= 60%', value: gradingRules.above60 },
                { key: 'below60', label: 'Score < 60%', value: gradingRules.below60 },
              ].map((rule) => (
                <div key={rule.key} className="flex items-center justify-between p-4 bg-white/50 dark:bg-surface-800/50 rounded-xl">
                  <span className="font-medium text-surface-700 dark:text-surface-300">{rule.label}</span>
                  <select
                    className="px-4 py-2 rounded-lg bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={rule.value}
                    onChange={(e) =>
                      setGradingRules({
                        ...gradingRules,
                        [rule.key]: e.target.value as typeof gradingRules[keyof typeof gradingRules],
                      })
                    }
                  >
                    <option value="A">A</option>
                    <option value="A-">A-</option>
                    <option value="B-">B-</option>
                    <option value="C">C</option>
                    <option value="E">E</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-between">
              <Button variant="secondary" onClick={() => setStep(2)}>
                Back
              </Button>
              <div className="flex space-x-3">
                <Button variant="secondary" onClick={() => setShowPreview(true)}>
                  <Eye className="w-5 h-5 mr-2" />
                  Preview
                </Button>
                <Button onClick={handleSubmit}>
                  <Save className="w-5 h-5 mr-2" />
                  Create Quiz
                </Button>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* AI Generation Modal */}
      <Modal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
        title="Generate Questions with AI"
        size="lg"
      >
        <div className="space-y-6">
          {/* AI Provider Info */}
          <div className="p-4 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/30 dark:to-accent-900/30 rounded-xl border border-primary-200 dark:border-primary-700/50">
            <div className="flex items-start space-x-3">
              <Sparkles className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-white">Powered by Google Gemini AI</p>
                <p className="text-xs text-surface-600 dark:text-surface-400 mt-1">
                  Get your free API key from{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 dark:text-primary-400 underline hover:text-primary-700 dark:hover:text-primary-300"
                  >
                    Google AI Studio
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Topic Input */}
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
              Topic / Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={aiConfig.topic}
              onChange={(e) => setAiConfig({ ...aiConfig, topic: e.target.value })}
              placeholder="e.g., Arrays and Loops, OOP Concepts, Recursion..."
              className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* API Key Input (Optional) */}
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
              Gemini API Key <span className="text-surface-400">(Optional)</span>
            </label>
            <input
              type="password"
              value={aiConfig.apiKey}
              onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
              placeholder="Leave empty to use server's API key..."
              className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">
              Only needed if the server doesn't have an API key configured
            </p>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-3 gap-4">
            {/* Question Type */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                Question Type
              </label>
              <select
                value={aiConfig.questionType}
                onChange={(e) => setAiConfig({ ...aiConfig, questionType: e.target.value as QuestionType })}
                className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="mcq">Multiple Choice</option>
                <option value="output">Output Based</option>
                <option value="trace">Code Tracing</option>
                <option value="error">Error Finding</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                Difficulty
              </label>
              <select
                value={aiConfig.difficulty}
                onChange={(e) => setAiConfig({ ...aiConfig, difficulty: e.target.value as DifficultyLevel })}
                className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            {/* Number of Questions */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                Number of Questions
              </label>
              <select
                value={aiConfig.count}
                onChange={(e) => setAiConfig({ ...aiConfig, count: parseInt(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>
          </div>

          {/* Language Info */}
          <div className="p-3 bg-surface-100 dark:bg-surface-800 rounded-xl">
            <p className="text-sm text-surface-600 dark:text-surface-400">
              Questions will be generated for{' '}
              <span className="font-semibold text-primary-600 dark:text-primary-400">
                {quizDetails.language.toUpperCase()}
              </span>
              {' '}(set in Step 1)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAIModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleGenerateWithAI}
              disabled={isGenerating || !aiConfig.topic}
              className="min-w-[160px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Questions
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}

export default CreateQuiz;
