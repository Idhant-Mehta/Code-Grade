import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Award, BookOpen, Clock } from 'lucide-react';
import { GlassCard, Badge } from '@/components/ui';

// Mock analytics data
const performanceData = [
  { month: 'Sep', score: 72 },
  { month: 'Oct', score: 78 },
  { month: 'Nov', score: 82 },
  { month: 'Dec', score: 75 },
  { month: 'Jan', score: 88 },
];

const topicData = [
  { topic: 'Arrays', accuracy: 92 },
  { topic: 'Loops', accuracy: 88 },
  { topic: 'Functions', accuracy: 85 },
  { topic: 'OOP', accuracy: 78 },
  { topic: 'Recursion', accuracy: 65 },
  { topic: 'Trees', accuracy: 58 },
];

const gradeDistribution = [
  { name: 'A', value: 3, color: '#10b981' },
  { name: 'A-', value: 4, color: '#22c55e' },
  { name: 'B-', value: 3, color: '#f59e0b' },
  { name: 'C', value: 1, color: '#f97316' },
  { name: 'E', value: 1, color: '#ef4444' },
];

const recentQuizzes = [
  { title: 'Python Fundamentals', score: 92, grade: 'A-', date: '2026-01-15', timeTaken: '25 min' },
  { title: 'JavaScript ES6', score: 85, grade: 'B-', date: '2026-01-12', timeTaken: '32 min' },
  { title: 'Java OOP', score: 78, grade: 'B-', date: '2026-01-08', timeTaken: '40 min' },
  { title: 'C++ Pointers', score: 95, grade: 'A', date: '2026-01-05', timeTaken: '28 min' },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function Analytics() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-display-sm font-bold text-surface-900 dark:text-white mb-2">Performance Analytics</h1>
        <p className="text-xl text-surface-600 dark:text-surface-400">Track your progress and identify areas for improvement</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Average Score</p>
              <p className="text-3xl font-bold text-surface-900 dark:text-white">85%</p>
            </div>
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-2 flex items-center">
            <TrendingUp className="w-4 h-4 mr-1" />
            +8% from last month
          </p>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Quizzes Completed</p>
              <p className="text-3xl font-bold text-surface-900 dark:text-white">12</p>
            </div>
            <div className="p-3 bg-primary-100 dark:bg-primary-900/40 rounded-xl">
              <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-2">This semester</p>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Best Grade</p>
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">A</p>
            </div>
            <div className="p-3 bg-amber-100 dark:bg-amber-900/40 rounded-xl">
              <Award className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-2">C++ Pointers Quiz</p>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-surface-500 dark:text-surface-400">Avg. Time</p>
              <p className="text-3xl font-bold text-surface-900 dark:text-white">28m</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-xl">
              <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-2">Per quiz</p>
        </GlassCard>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Performance Over Time */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Performance Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  dot={{ fill: '#0ea5e9', strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </motion.div>

        {/* Grade Distribution */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Grade Distribution</h2>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={gradeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {gradeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center flex-wrap gap-4 mt-4">
              {gradeDistribution.map((grade) => (
                <div key={grade.name} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: grade.color }}
                  />
                  <span className="text-sm text-surface-600 dark:text-surface-400">
                    {grade.name}: {grade.value}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Topic Performance */}
      <motion.div variants={item}>
        <GlassCard className="p-6">
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Topic-wise Accuracy</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topicData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" domain={[0, 100]} stroke="#6b7280" />
              <YAxis dataKey="topic" type="category" width={80} stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Bar
                dataKey="accuracy"
                fill="#0ea5e9"
                radius={[0, 8, 8, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Strengths & Weaknesses */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Insights</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-surface-700 dark:text-surface-300 mb-3 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                  Strengths
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['Arrays', 'Loops', 'Functions', 'Strings'].map((s) => (
                    <Badge key={s} variant="success">{s}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium text-surface-700 dark:text-surface-300 mb-3 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-red-500 mr-2" />
                  Areas for Improvement
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['Recursion', 'Trees', 'Time Complexity'].map((w) => (
                    <Badge key={w} variant="danger">{w}</Badge>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-primary-50 dark:bg-primary-900/30 rounded-xl border border-primary-200 dark:border-primary-700/50">
                <p className="text-sm text-primary-800 dark:text-primary-200">
                  <strong>Recommendation:</strong> Focus on practicing recursion problems and
                  understanding tree traversal algorithms. Consider reviewing time complexity
                  analysis for common algorithms.
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Recent Quiz History */}
        <motion.div variants={item}>
          <GlassCard className="p-6">
            <h2 className="text-xl font-semibold text-surface-900 dark:text-white mb-6">Recent Quizzes</h2>
            <div className="space-y-4">
              {recentQuizzes.map((quiz, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-white/50 dark:bg-surface-800/50 rounded-xl"
                >
                  <div>
                    <h3 className="font-medium text-surface-900 dark:text-white">{quiz.title}</h3>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-surface-500 dark:text-surface-400">
                      <span>{quiz.date}</span>
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {quiz.timeTaken}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        quiz.grade === 'A' || quiz.grade === 'A-'
                          ? 'success'
                          : quiz.grade === 'B-'
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {quiz.grade}
                    </Badge>
                    <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">{quiz.score}%</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Analytics;
