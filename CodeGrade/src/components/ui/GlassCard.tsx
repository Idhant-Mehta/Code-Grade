import { motion, HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  blur?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className = '', hover = true, blur = 'lg', glow = false, ...props }, ref) => {
    const blurClasses = {
      sm: 'backdrop-blur-sm',
      md: 'backdrop-blur-md',
      lg: 'backdrop-blur-lg',
      xl: 'backdrop-blur-xl',
    };

    return (
      <motion.div
        ref={ref}
        className={`
          relative overflow-hidden rounded-2xl
          bg-white/80 dark:bg-surface-900/80
          ${blurClasses[blur]}
          border border-white/30 dark:border-surface-700/50
          shadow-glass dark:shadow-dark-glass
          ${hover ? 'transition-all duration-300 hover:shadow-glass-lg dark:hover:shadow-glow hover:bg-white/90 dark:hover:bg-surface-900/90 hover:border-primary-200/50 dark:hover:border-primary-500/30' : ''}
          ${glow ? 'shadow-glow' : ''}
          ${className}
        `}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        {...props}
      >
        {/* Premium gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-primary-500/5 dark:from-white/5 dark:via-transparent dark:to-primary-500/10 pointer-events-none" />
        
        {/* Content */}
        <div className="relative z-10">{children}</div>
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

export default GlassCard;
