import { motion } from 'framer-motion';
import { BookOpen, Clock, Trophy, TrendingUp, Calendar, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassCard, ProgressBar, Badge } from '@/components/ui';
import { useAuthStore } from '@/stores';

// Mock data for demonstration
const upcomingQuizzes = [
  {
    id: '1',
    title: 'Python Fundamentals',
    language: 'python',
    date: '2026-01-20',
    time: '10:00 AM',
    duration: 30,
    questions: 20,
  },
  {
    id: '2',
    title: 'Data Structures in C++',
    language: 'cpp',
    date: '2026-01-22',
    time: '2:00 PM',
    duration: 45,
    questions: 25,
  },
];

const recentResults = [
  { title: 'JavaScript Basics', score: 92, grade: 'A-', date: '2026-01-15' },
  { title: 'Java OOP', score: 85, grade: 'B-', date: '2026-01-12' },
  { title: 'C Programming', score: 78, grade: 'B-', date: '2026-01-08' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function StudentDashboard() {
  const { user } = useAuthStore();

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Welcome Header */}
      <motion.div variants={item}>
        <h1 className="text-display-sm font-bold text-surface-900 dark:text-white mb-2">
          Welcome back, {user?.fullName?.split(' ')[0] || 'Student'}!
        </h1>
        <p className="text-xl text-surface-600 dark:text-surface-400">Ready to ace your next quiz?</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Quizzes Taken</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">12</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
              <Trophy className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Average Score</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">85%</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
              <TrendingUp className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Current Streak</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">5 days</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Pending</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white">2</p>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Quizzes */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-surface-900 dark:text-white">Upcoming Quizzes</h2>
              <Link
                to="/quizzes"
                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm flex items-center"
              >
                View all <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingQuizzes.map((quiz) => (
                <motion.div
                  key={quiz.id}
                  className="p-4 bg-white/50 dark:bg-surface-800/50 rounded-xl border border-surface-100 dark:border-surface-700 hover:shadow-lg dark:hover:shadow-glow transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-surface-900 dark:text-white">{quiz.title}</h3>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-surface-500 dark:text-surface-400">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {quiz.date}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {quiz.duration} min
                        </span>
                      </div>
                    </div>
                    <Badge variant="info">{quiz.language.toUpperCase()}</Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Recent Results */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-surface-900 dark:text-white">Recent Results</h2>
              <Link
                to="/analytics"
                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm flex items-center"
              >
                View analytics <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentResults.map((result, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-surface-900 dark:text-white">{result.title}</span>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={
                          result.grade === 'A' || result.grade === 'A-'
                            ? 'success'
                            : result.grade === 'B-'
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {result.grade}
                      </Badge>
                    </div>
                  </div>
                  <ProgressBar
                    value={result.score}
                    showPercentage={false}
                    size="sm"
                    color={result.score >= 90 ? 'success' : result.score >= 75 ? 'primary' : 'warning'}
                  />
                  <p className="text-xs text-surface-400 dark:text-surface-500">{result.date}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Performance Overview */}
      <motion.div variants={item}>
        <GlassCard className="p-6">
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Performance by Topic</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { topic: 'Arrays & Strings', accuracy: 92 },
              { topic: 'Loops & Conditionals', accuracy: 88 },
              { topic: 'Functions', accuracy: 85 },
              { topic: 'Recursion', accuracy: 65 },
              { topic: 'Object-Oriented Programming', accuracy: 78 },
              { topic: 'Time Complexity', accuracy: 58 },
            ].map((item, index) => (
              <ProgressBar
                key={index}
                label={item.topic}
                value={item.accuracy}
                color={item.accuracy >= 80 ? 'success' : item.accuracy >= 60 ? 'warning' : 'danger'}
              />
            ))}
          </div>
          <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-700/50">
            <p className="text-sm text-amber-800 dark:text-amber-300">
              <strong>Suggestion:</strong> You need improvement in{' '}
              <span className="font-semibold">Recursion</span> and{' '}
              <span className="font-semibold">Time Complexity</span>. Practice more problems in
              these areas!
            </p>
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}

export default StudentDashboard;
