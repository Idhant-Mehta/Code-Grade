import type { ProgrammingLanguage, QuestionType, DifficultyLevel } from '@/types';
import { getApiUrl } from './api';

interface GeneratedQuestion {
  type: QuestionType;
  difficulty: DifficultyLevel;
  questionText: string;
  codeSnippet: string;
  options: { text: string; isCorrect: boolean }[];
  points: number;
}

interface GenerateQuestionsParams {
  language: ProgrammingLanguage;
  topic: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  count: number;
}

// Gemini AI API endpoint
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Primary function - tries server first, then falls back to direct API
export async function generateQuestionsWithAI(
  params: GenerateQuestionsParams,
  apiKey?: string
): Promise<GeneratedQuestion[]> {
  // Try server endpoint first (no API key needed from frontend)
  try {
    const response = await fetch(getApiUrl('/api/generate-questions'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.data) {
        return validateQuestions(data.data, params);
      }
    }
  } catch (error) {
    console.log('Server endpoint not available, falling back to direct API');
  }

  // Fallback to direct API call if server fails and API key is provided
  if (!apiKey) {
    throw new Error('Server is not available and no API key provided');
  }

  return generateQuestionsDirectly(params, apiKey);
}

// Direct API call (fallback)
async function generateQuestionsDirectly(
  params: GenerateQuestionsParams,
  apiKey: string
): Promise<GeneratedQuestion[]> {
  const { language, topic, difficulty, questionType, count } = params;

  const questionTypeDescriptions: Record<QuestionType, string> = {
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

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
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
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response - handle potential markdown code blocks
    let jsonStr = generatedText.trim();
    
    // Remove markdown code blocks if present
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    // Find JSON array in response
    const arrayStart = jsonStr.indexOf('[');
    const arrayEnd = jsonStr.lastIndexOf(']');
    if (arrayStart !== -1 && arrayEnd !== -1) {
      jsonStr = jsonStr.substring(arrayStart, arrayEnd + 1);
    }

    const questions: GeneratedQuestion[] = JSON.parse(jsonStr);
    return validateQuestions(questions, params);
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw error;
  }
}

// Validate and sanitize questions
function validateQuestions(
  questions: GeneratedQuestion[],
  params: GenerateQuestionsParams
): GeneratedQuestion[] {
  const { questionType, difficulty } = params;
  return questions.map((q, index) => ({
    type: q.type || questionType,
    difficulty: q.difficulty || difficulty,
    questionText: q.questionText || `Question ${index + 1}`,
    codeSnippet: q.codeSnippet || '',
    options: q.options?.length === 4 ? q.options : [
      { text: 'Option A', isCorrect: true },
      { text: 'Option B', isCorrect: false },
      { text: 'Option C', isCorrect: false },
      { text: 'Option D', isCorrect: false },
    ],
    points: q.points || (difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15),
  }));
}

// Alternative: Use OpenAI API
export async function generateQuestionsWithOpenAI(
  params: GenerateQuestionsParams,
  apiKey: string
): Promise<GeneratedQuestion[]> {
  const { language, topic, difficulty, questionType, count } = params;

  const questionTypeDescriptions: Record<QuestionType, string> = {
    mcq: 'Multiple Choice Questions with 4 options where only one is correct',
    output: 'Output prediction questions where students must determine what the code will print',
    trace: 'Code tracing questions where students follow the execution flow to find the result',
    error: 'Error finding questions where students identify bugs or errors in the code',
  };

  const prompt = `Generate ${count} ${difficulty} difficulty ${questionTypeDescriptions[questionType]} about "${topic}" in ${language.toUpperCase()} for college CS students.

Return a JSON array where each question has:
- type: "${questionType}"
- difficulty: "${difficulty}"
- questionText: string
- codeSnippet: string (use \\n for newlines)
- options: array of 4 objects with {text: string, isCorrect: boolean} - exactly one must be correct
- points: ${difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15}

Make questions educational, realistic, and appropriately challenging.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert programming instructor. Always respond with valid JSON arrays only, no markdown formatting.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to generate questions');
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content;

    if (!generatedText) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response
    let jsonStr = generatedText.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    const questions: GeneratedQuestion[] = JSON.parse(jsonStr);

    return questions.map((q, index) => ({
      type: q.type || questionType,
      difficulty: q.difficulty || difficulty,
      questionText: q.questionText || `Question ${index + 1}`,
      codeSnippet: q.codeSnippet || '',
      options: q.options?.length === 4 ? q.options : [
        { text: 'Option A', isCorrect: true },
        { text: 'Option B', isCorrect: false },
        { text: 'Option C', isCorrect: false },
        { text: 'Option D', isCorrect: false },
      ],
      points: q.points || (difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 15),
    }));
  } catch (error) {
    console.error('OpenAI Generation Error:', error);
    throw error;
  }
}
