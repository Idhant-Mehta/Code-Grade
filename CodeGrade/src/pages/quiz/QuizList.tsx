import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Clock, BookOpen, Play, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassCard, Input, Badge, Button } from '@/components/ui';
import type { ProgrammingLanguage } from '@/types';
import { getApiUrl } from '@/lib/api';

interface QuizItem {
  id: string;
  title: string;
  description: string;
  language: ProgrammingLanguage;
  duration: number;
  totalQuestions: number;
  difficulty: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

const languageColors: Record<ProgrammingLanguage, string> = {
  python: 'bg-yellow-100 text-yellow-700',
  cpp: 'bg-blue-100 text-blue-700',
  c: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
  java: 'bg-red-100 text-red-700',
  javascript: 'bg-amber-100 text-amber-700',
};

const difficultyColors: Record<string, string> = {
  easy: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
  medium: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  hard: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function QuizList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(getApiUrl('/api/quizzes'));
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            const now = new Date();
            const transformed: QuizItem[] = data.data.map((q: Record<string, unknown>) => ({
              id: q.id,
              title: q.title,
              description: q.description || '',
              language: q.language as ProgrammingLanguage,
              duration: q.duration,
              totalQuestions: q.total_questions || 0,
              difficulty: 'medium',
              startTime: q.start_time,
              endTime: q.end_time,
              isAvailable: new Date(q.start_time as string) <= now && new Date(q.end_time as string) >= now,
            }));
            setQuizzes(transformed);
          }
        }
      } catch (error) {
        console.error('Failed to fetch quizzes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLanguage = selectedLanguage === 'all' || quiz.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  });

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-display-sm font-bold text-surface-900 dark:text-white mb-2">Available Quizzes</h1>
        <p className="text-xl text-surface-600 dark:text-surface-400">Choose a quiz to test your coding skills</p>
      </motion.div>

      {/* Filters */}
      <motion.div variants={item}>
        <GlassCard className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search quizzes..."
                icon={<Search className="w-5 h-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-surface-400" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-4 py-3 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-gray-200 dark:border-surface-700 text-surface-700 dark:text-surface-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Languages</option>
                <option value="python">Python</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
                <option value="java">Java</option>
                <option value="javascript">JavaScript</option>
              </select>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Loading State */}
      {isLoading && (
        <motion.div variants={item} className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </motion.div>
      )}

      {/* Quiz Grid */}
      {!isLoading && (
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredQuizzes.map((quiz) => (
            <motion.div
              key={quiz.id}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <GlassCard className="p-6 h-full">
                <div className="flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${languageColors[quiz.language] || 'bg-gray-100 text-gray-700'}`}>
                        {quiz.language.toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[quiz.difficulty] || difficultyColors.medium}`}>
                        {quiz.difficulty}
                      </span>
                    </div>
                    {quiz.isAvailable ? (
                      <Badge variant="success">Available</Badge>
                    ) : (
                      <Badge variant="default">Closed</Badge>
                    )}
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">{quiz.title}</h3>
                  <p className="text-surface-600 dark:text-surface-400 mb-4 flex-1">{quiz.description}</p>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm text-surface-500 dark:text-surface-400 mb-4">
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {quiz.duration} min
                    </span>
                    <span className="flex items-center">
                      <BookOpen className="w-4 h-4 mr-1" />
                      {quiz.totalQuestions} questions
                    </span>
                  </div>

                  {/* Action */}
                  {quiz.isAvailable ? (
                    <Link to={`/quiz/${quiz.id}`}>
                      <Button className="w-full flex items-center justify-center">
                        <Play className="w-5 h-5 mr-2" />
                        Start Quiz
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="secondary" disabled className="w-full">
                      Quiz Closed
                    </Button>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      )}

      {!isLoading && filteredQuizzes.length === 0 && (
        <motion.div variants={item}>
          <GlassCard className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-surface-300 dark:text-surface-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-surface-900 dark:text-white mb-2">No quizzes found</h3>
            <p className="text-surface-600 dark:text-surface-400">
              {quizzes.length === 0
                ? 'No quizzes have been created yet. Check back later!'
                : 'Try adjusting your search or filter criteria'}
            </p>
          </GlassCard>
        </motion.div>
      )}
    </motion.div>
  );
}

export default QuizList;
