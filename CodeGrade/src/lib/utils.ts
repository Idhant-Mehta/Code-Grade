import { clsx, ClassValue } from './clsx';

// Tailwind merge utility (simplified for this project)
function twMerge(...classes: string[]): string {
  return classes.filter(Boolean).join(' ');
}

// Utility for merging Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format time duration
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

// Format date for display
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Calculate percentage
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

// Get grade based on percentage and rules
export function calculateGrade(
  percentage: number,
  allAttempted: boolean,
  rules: {
    allAttempted: string;
    above90: string;
    above75: string;
    above60: string;
    below60: string;
  }
): string {
  if (allAttempted && percentage === 100) return rules.allAttempted;
  if (percentage >= 90) return rules.above90;
  if (percentage >= 75) return rules.above75;
  if (percentage >= 60) return rules.above60;
  return rules.below60;
}

// Programming language display names
export const languageNames: Record<string, string> = {
  c: 'C',
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
  javascript: 'JavaScript',
};

// Grade colors for UI
export const gradeColors: Record<string, string> = {
  A: 'text-emerald-500',
  'A-': 'text-green-500',
  'B-': 'text-yellow-500',
  C: 'text-orange-500',
  E: 'text-red-500',
};

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Generate unique ID
export function generateId(): string {
  return crypto.randomUUID();
}
