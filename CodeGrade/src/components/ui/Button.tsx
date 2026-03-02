import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import type { ButtonProps } from '@/types';

const variants = {
  primary: `
    bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700
    hover:from-primary-600 hover:via-primary-700 hover:to-primary-800
    text-white shadow-lg shadow-primary-500/30
    hover:shadow-xl hover:shadow-primary-500/40
    border border-primary-400/20
  `,
  secondary: `
    bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm
    hover:bg-white dark:hover:bg-surface-700
    text-surface-900 dark:text-white 
    border border-surface-200 dark:border-surface-600
    shadow-soft hover:shadow-lg dark:shadow-dark-glass
    hover:border-primary-300 dark:hover:border-primary-500/50
  `,
  outline: `
    bg-transparent
    hover:bg-surface-100 dark:hover:bg-surface-800
    text-surface-700 dark:text-surface-300
    border border-surface-300 dark:border-surface-600
    hover:border-surface-400 dark:hover:border-surface-500
  `,
  ghost: `
    bg-transparent hover:bg-surface-100/50 dark:hover:bg-surface-800/50
    text-surface-700 dark:text-surface-300
    hover:text-primary-600 dark:hover:text-primary-400
  `,
  danger: `
    bg-gradient-to-r from-red-500 to-rose-600
    hover:from-red-600 hover:to-rose-700
    text-white shadow-lg shadow-red-500/30
    border border-red-400/20
  `,
};

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        relative inline-flex items-center justify-center
        font-semibold rounded-xl
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
    >
      {loading && (
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
      )}
      {children}
    </motion.button>
  );
}

export default Button;
