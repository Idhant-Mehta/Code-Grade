// ===========================================
// CodeGrade Backend Server
// ===========================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import ExcelJS from 'exceljs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Load environment variables
config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Supabase client (server-side with service role key)
let supabase = null;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
  console.log('Supabase connected successfully');
} else {
  console.warn('Supabase credentials not found. Database features will be disabled.');
}

// Middleware to check if Supabase is available
const requireSupabase = (req, res, next) => {
  if (!supabase) {
    return res.status(503).json({ 
      success: false, 
      error: 'Database not configured' 
    });
  }
  next();
};

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for SPA
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? true // Allow same origin in production
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Ensure temp directory exists
const tempDir = process.env.EXCEL_TEMP_DIR || './temp/exports';
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// ===========================================
// Health Check
// ===========================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===========================================
// AI Question Generation
// ===========================================
app.post('/api/generate-questions', async (req, res) => {
  try {
    const { language, topic, difficulty, questionType, count } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ 
        success: false, 
        error: 'AI API key not configured on server' 
      });
    }

    const questionTypeDescriptions = {
      mcq: 'Multiple Choice Questions with 4 options where only one is correct',
      output: 'Output prediction questions where students must determine what the code will print',
      trace: 'Code tracing questions where students follow the execution flow to find the result',
      error: 'Error finding questions where students identify bugs or errors in the code',
    };

    const prompt = `You are an expert programming instructor creating quiz questions for college students.

Generate ${count} ${difficulty} difficulty ${questionTypeDescriptions[questionType]} about "${topic}" in ${language.toUpperCase()}.

IMPORTANT: Return ONLY a valid JSON array, no markdown, no explanation.

Each question object must have exactly this structure:
{
  "type": "${questionType}",
  "difficulty": "${difficulty}",
  "questionText": "The question text",
  "codeSnippet": "The code snippet (use \\n for newlines)",
  "options": [
    {"text": "Option A", "isCorrect": false},
    {"text": "Option B", "isCorrect": true},
    {"text": "Option C", "isCorrect": false},
    {"text": "Option D", "isCorrect": false}
  ],
  "points": ${difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15}
}

Requirements:
1. Questions should be appropriate for undergraduate CS students
2. Code snippets should be realistic and educational
3. Only ONE option should be marked as correct (isCorrect: true)
4. All options should be plausible to avoid obvious answers
5. Include proper code formatting with correct syntax
6. For ${language}, use idiomatic code patterns

Return ONLY the JSON array, starting with [ and ending with ]`;

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to generate questions');
    }

    const data = await response.json();
    let generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('No response from AI');
    }

    // Clean up the response
    generatedText = generatedText.trim();
    if (generatedText.startsWith('```json')) {
      generatedText = generatedText.slice(7);
    } else if (generatedText.startsWith('```')) {
      generatedText = generatedText.slice(3);
    }
    if (generatedText.endsWith('```')) {
      generatedText = generatedText.slice(0, -3);
    }
    generatedText = generatedText.trim();

    // Find JSON array in response
    const arrayStart = generatedText.indexOf('[');
    const arrayEnd = generatedText.lastIndexOf(']');
    if (arrayStart !== -1 && arrayEnd !== -1) {
      generatedText = generatedText.substring(arrayStart, arrayEnd + 1);
    }

    const questions = JSON.parse(generatedText);
    res.json({ success: true, data: questions });
  } catch (error) {
    console.error('AI Generation Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to generate questions' 
    });
  }
});

// ===========================================
// Quiz Routes
// ===========================================

// Get all quizzes (with optional filters)
app.get('/api/quizzes', requireSupabase, async (req, res) => {
  try {
    const { language, status } = req.query;
    
    let query = supabase.from('quizzes').select('*');
    
    if (language) query = query.eq('language', language);
    if (status === 'active') {
      const now = new Date().toISOString();
      query = query.lte('start_time', now).gte('end_time', now);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch quizzes' });
  }
});

// Get single quiz by ID
app.get('/api/quizzes/:id', requireSupabase, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('quizzes')
      .select(`
        *,
        questions:quiz_questions(*)
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch quiz' });
  }
});

// Create new quiz (teacher only)
app.post('/api/quizzes', requireSupabase, async (req, res) => {
  try {
    const { title, description, language, duration, startTime, endTime, gradingRules, questions } = req.body;
    
    // Create quiz
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        title,
        description,
        language,
        duration,
        start_time: startTime,
        end_time: endTime,
        grading_rules: gradingRules,
        total_questions: questions.length,
        total_points: questions.reduce((sum, q) => sum + q.points, 0),
      })
      .select()
      .single();
    
    if (quizError) throw quizError;
    
    // Create questions
    const questionsWithQuizId = questions.map((q, index) => ({
      quiz_id: quiz.id,
      type: q.type,
      difficulty: q.difficulty,
      question_text: q.questionText,
      code_snippet: q.codeSnippet,
      options: q.options,
      correct_answer: q.options.find(o => o.isCorrect)?.id,
      points: q.points,
      order: index + 1,
    }));
    
    const { error: questionsError } = await supabase
      .from('quiz_questions')
      .insert(questionsWithQuizId);
    
    if (questionsError) throw questionsError;
    
    res.json({ success: true, data: quiz });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ success: false, error: 'Failed to create quiz' });
  }
});

// Delete quiz (teacher only)
app.delete('/api/quizzes/:id', requireSupabase, async (req, res) => {
  try {
    const { id } = req.params;
    
    // First delete all questions associated with the quiz
    const { error: questionsError } = await supabase
      .from('quiz_questions')
      .delete()
      .eq('quiz_id', id);
    
    if (questionsError) {
      console.error('Error deleting questions:', questionsError);
    }
    
    // Delete all attempts associated with the quiz
    const { error: attemptsError } = await supabase
      .from('quiz_attempts')
      .delete()
      .eq('quiz_id', id);
    
    if (attemptsError) {
      console.error('Error deleting attempts:', attemptsError);
    }
    
    // Finally delete the quiz
    const { error: quizError } = await supabase
      .from('quizzes')
      .delete()
      .eq('id', id);
    
    if (quizError) throw quizError;
    
    res.json({ success: true, message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ success: false, error: 'Failed to delete quiz' });
  }
});

// ===========================================
// Quiz Attempt Routes
// ===========================================

// Start quiz attempt
app.post('/api/attempts/start', requireSupabase, async (req, res) => {
  try {
    const { quizId, studentId } = req.body;
    
    // Check if student already attempted this quiz
    const { data: existingAttempt } = await supabase
      .from('quiz_attempts')
      .select('id')
      .eq('quiz_id', quizId)
      .eq('student_id', studentId)
      .single();
    
    if (existingAttempt) {
      return res.status(400).json({ 
        success: false, 
        error: 'You have already attempted this quiz' 
      });
    }
    
    // Create new attempt
    const { data: attempt, error } = await supabase
      .from('quiz_attempts')
      .insert({
        id: uuidv4(),
        quiz_id: quizId,
        student_id: studentId,
        started_at: new Date().toISOString(),
        is_submitted: false,
      })
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, data: attempt });
  } catch (error) {
    console.error('Error starting attempt:', error);
    res.status(500).json({ success: false, error: 'Failed to start quiz attempt' });
  }
});

// Submit quiz attempt
app.post('/api/attempts/:id/submit', requireSupabase, async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    
    // Get attempt and quiz info
    const { data: attempt, error: attemptError } = await supabase
      .from('quiz_attempts')
      .select(`
        *,
        quiz:quizzes(*, questions:quiz_questions(*))
      `)
      .eq('id', id)
      .single();
    
    if (attemptError) throw attemptError;
    if (attempt.is_submitted) {
      return res.status(400).json({ success: false, error: 'Quiz already submitted' });
    }
    
    // Calculate score
    const questions = attempt.quiz.questions;
    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    
    const processedAnswers = answers.map(answer => {
      const question = questions.find(q => q.id === answer.questionId);
      const isCorrect = question?.correct_answer === answer.selectedAnswer;
      
      totalPoints += question?.points || 0;
      if (isCorrect) {
        correctCount++;
        earnedPoints += question?.points || 0;
      }
      
      return {
        question_id: answer.questionId,
        selected_answer: answer.selectedAnswer,
        is_correct: isCorrect,
        time_spent: answer.timeSpent || 0,
      };
    });
    
    const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const allAttempted = answers.length === questions.length;
    
    // Calculate grade based on rules
    const rules = attempt.quiz.grading_rules;
    let grade;
    if (allAttempted && percentage === 100) grade = rules.allAttempted;
    else if (percentage >= 90) grade = rules.above90;
    else if (percentage >= 75) grade = rules.above75;
    else if (percentage >= 60) grade = rules.above60;
    else grade = rules.below60;
    
    // Calculate time taken
    const startTime = new Date(attempt.started_at);
    const timeTaken = Math.round((Date.now() - startTime.getTime()) / 1000);
    
    // Update attempt
    const { error: updateError } = await supabase
      .from('quiz_attempts')
      .update({
        answers: processedAnswers,
        score: earnedPoints,
        percentage,
        grade,
        time_taken: timeTaken,
        is_submitted: true,
        submitted_at: new Date().toISOString(),
      })
      .eq('id', id);
    
    if (updateError) throw updateError;
    
    res.json({ 
      success: true, 
      data: { 
        score: earnedPoints, 
        percentage, 
        grade, 
        correctCount,
        totalQuestions: questions.length,
      } 
    });
  } catch (error) {
    console.error('Error submitting attempt:', error);
    res.status(500).json({ success: false, error: 'Failed to submit quiz' });
  }
});

// ===========================================
// Analytics Routes
// ===========================================

// Get student analytics
app.get('/api/analytics/student/:studentId', requireSupabase, async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const { data: attempts, error } = await supabase
      .from('quiz_attempts')
      .select(`
        *,
        quiz:quizzes(title, language)
      `)
      .eq('student_id', studentId)
      .eq('is_submitted', true)
      .order('submitted_at', { ascending: false });
    
    if (error) throw error;
    
    // Calculate analytics
    const totalQuizzes = attempts.length;
    const averageScore = totalQuizzes > 0 
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / totalQuizzes)
      : 0;
    
    // Grade distribution
    const gradeDistribution = { A: 0, 'A-': 0, 'B-': 0, C: 0, E: 0 };
    attempts.forEach(a => {
      if (gradeDistribution[a.grade] !== undefined) {
        gradeDistribution[a.grade]++;
      }
    });
    
    // Progress over time
    const progressOverTime = attempts.slice(0, 10).reverse().map(a => ({
      date: a.submitted_at,
      score: a.percentage,
      quizTitle: a.quiz.title,
    }));
    
    res.json({
      success: true,
      data: {
        totalQuizzes,
        averageScore,
        gradeDistribution,
        progressOverTime,
        recentAttempts: attempts.slice(0, 5),
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
});

// ===========================================
// Excel Export Routes
// ===========================================

// Export quiz results to Excel
app.get('/api/export/quiz/:quizId', requireSupabase, async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Get quiz and all attempts
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single();
    
    if (quizError) throw quizError;
    
    const { data: attempts, error: attemptsError } = await supabase
      .from('quiz_attempts')
      .select(`
        *,
        student:users(full_name, roll_number, email)
      `)
      .eq('quiz_id', quizId)
      .eq('is_submitted', true)
      .order('submitted_at', { ascending: true });
    
    if (attemptsError) throw attemptsError;
    
    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CodeGrade';
    workbook.created = new Date();
    
    const worksheet = workbook.addWorksheet('Quiz Results');
    
    // Define columns
    worksheet.columns = [
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Marks', key: 'marks', width: 10 },
      { header: 'Percentage', key: 'percentage', width: 12 },
      { header: 'Grade', key: 'grade', width: 10 },
      { header: 'Questions Attempted', key: 'attempted', width: 20 },
      { header: 'Correct Answers', key: 'correct', width: 15 },
      { header: 'Incorrect Answers', key: 'incorrect', width: 18 },
      { header: 'Time Taken', key: 'timeTaken', width: 15 },
      { header: 'Submitted At', key: 'submittedAt', width: 20 },
    ];
    
    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0EA5E9' },
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    
    // Add data rows
    attempts.forEach(attempt => {
      const answersArray = attempt.answers || [];
      const correctCount = answersArray.filter(a => a.is_correct).length;
      const incorrectCount = answersArray.length - correctCount;
      
      // Format time taken
      const minutes = Math.floor(attempt.time_taken / 60);
      const seconds = attempt.time_taken % 60;
      const timeTakenStr = `${minutes}m ${seconds}s`;
      
      worksheet.addRow({
        rollNumber: attempt.student?.roll_number || 'N/A',
        studentName: attempt.student?.full_name || 'N/A',
        marks: attempt.score,
        percentage: `${attempt.percentage}%`,
        grade: attempt.grade,
        attempted: answersArray.length,
        correct: correctCount,
        incorrect: incorrectCount,
        timeTaken: timeTakenStr,
        submittedAt: new Date(attempt.submitted_at).toLocaleString(),
      });
    });
    
    // Generate file
    const fileName = `${quiz.title.replace(/[^a-z0-9]/gi, '_')}_Results_${Date.now()}.xlsx`;
    const filePath = path.join(tempDir, fileName);
    
    await workbook.xlsx.writeFile(filePath);
    
    // Send file
    res.download(filePath, fileName, (err) => {
      // Clean up temp file after download
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      if (err) {
        console.error('Error sending file:', err);
      }
    });
  } catch (error) {
    console.error('Error exporting results:', error);
    res.status(500).json({ success: false, error: 'Failed to export results' });
  }
});

// ===========================================
// User Routes
// ===========================================

// Get user profile
app.get('/api/users/:id', requireSupabase, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
});

// Update user profile
app.patch('/api/users/:id', requireSupabase, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Only allow safe fields to be updated
    const allowedFields = ['full_name', 'roll_number', 'avatar_url'];
    const safeUpdates = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        safeUpdates[key] = updates[key];
      }
    }

    if (Object.keys(safeUpdates).length === 0) {
      return res.status(400).json({ success: false, error: 'No valid fields to update' });
    }

    const { data, error } = await supabase
      .from('users')
      .update(safeUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, error: 'Failed to update user' });
  }
});

// ===========================================
// Start Server
// ===========================================

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist');
  app.use(express.static(distPath));
  
  // Handle client-side routing
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`
  =============================================
   CodeGrade Backend Server
  =============================================
   Status:  Running
   Port:    ${PORT}
   Mode:    ${process.env.NODE_ENV || 'development'}
   Time:    ${new Date().toISOString()}
  =============================================
  `);
});
