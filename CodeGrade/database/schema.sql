-- ===========================================
-- CodeGrade Database Schema for Supabase
-- ===========================================
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================================
-- Users Table
-- ===========================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    roll_number TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own data
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    USING (auth.uid() = id);

-- Policy: Users can update their own data
CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    USING (auth.uid() = id);

-- ===========================================
-- Quizzes Table
-- ===========================================
CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    language TEXT NOT NULL CHECK (language IN ('c', 'cpp', 'java', 'python', 'javascript')),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    duration INTEGER NOT NULL DEFAULT 30, -- in minutes
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    total_questions INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    grading_rules JSONB DEFAULT '{
        "allAttempted": "A",
        "above90": "A-",
        "above75": "B-",
        "above60": "C",
        "below60": "E"
    }'::jsonb,
    assigned_groups TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view active quizzes
CREATE POLICY "Anyone can view quizzes"
    ON quizzes FOR SELECT
    TO authenticated
    USING (true);

-- Policy: Teachers can create quizzes
CREATE POLICY "Teachers can create quizzes"
    ON quizzes FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM users WHERE id = auth.uid() AND role = 'teacher'
        )
    );

-- Policy: Teachers can update their own quizzes
CREATE POLICY "Teachers can update own quizzes"
    ON quizzes FOR UPDATE
    TO authenticated
    USING (created_by = auth.uid());

-- ===========================================
-- Quiz Questions Table
-- ===========================================
CREATE TABLE IF NOT EXISTS quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('mcq', 'output', 'trace', 'error')),
    language TEXT NOT NULL CHECK (language IN ('c', 'cpp', 'java', 'python', 'javascript')),
    difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    question_text TEXT NOT NULL,
    code_snippet TEXT,
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    points INTEGER NOT NULL DEFAULT 5,
    "order" INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view questions for available quizzes
CREATE POLICY "Authenticated users can view questions"
    ON quiz_questions FOR SELECT
    TO authenticated
    USING (true);

-- ===========================================
-- Quiz Attempts Table
-- ===========================================
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    answers JSONB DEFAULT '[]'::jsonb,
    score INTEGER DEFAULT 0,
    percentage INTEGER DEFAULT 0,
    grade TEXT CHECK (grade IN ('A', 'A-', 'B-', 'C', 'E')),
    time_taken INTEGER DEFAULT 0, -- in seconds
    is_submitted BOOLEAN DEFAULT false,
    UNIQUE(quiz_id, student_id) -- One attempt per student per quiz
);

-- Enable RLS
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Policy: Students can view their own attempts
CREATE POLICY "Students can view own attempts"
    ON quiz_attempts FOR SELECT
    TO authenticated
    USING (student_id = auth.uid());

-- Policy: Teachers can view all attempts for their quizzes
CREATE POLICY "Teachers can view quiz attempts"
    ON quiz_attempts FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM quizzes 
            WHERE quizzes.id = quiz_attempts.quiz_id 
            AND quizzes.created_by = auth.uid()
        )
    );

-- Policy: Students can create attempts
CREATE POLICY "Students can create attempts"
    ON quiz_attempts FOR INSERT
    TO authenticated
    WITH CHECK (student_id = auth.uid());

-- Policy: Students can update their own attempts (submit)
CREATE POLICY "Students can submit attempts"
    ON quiz_attempts FOR UPDATE
    TO authenticated
    USING (student_id = auth.uid() AND is_submitted = false);

-- ===========================================
-- Indexes for Performance
-- ===========================================
CREATE INDEX IF NOT EXISTS idx_quizzes_language ON quizzes(language);
CREATE INDEX IF NOT EXISTS idx_quizzes_dates ON quizzes(start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz ON quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student ON quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz ON quiz_attempts(quiz_id);

-- ===========================================
-- Functions
-- ===========================================

-- Function to automatically update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger for quizzes table
CREATE TRIGGER update_quizzes_updated_at
    BEFORE UPDATE ON quizzes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ===========================================
-- Insert sample data (optional, for testing)
-- ===========================================

-- Sample teacher user
-- INSERT INTO users (email, full_name, role) VALUES 
-- ('teacher@thapar.edu', 'Prof. Sharma', 'teacher');

-- Sample student user
-- INSERT INTO users (email, full_name, roll_number, role) VALUES 
-- ('student@thapar.edu', 'Rahul Kumar', '102003456', 'student');
