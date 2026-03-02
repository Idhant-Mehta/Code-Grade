import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores';
import { Loader2 } from 'lucide-react';

export function AuthCallback() {
  const navigate = useNavigate();
  const { checkSession } = useAuthStore();

  useEffect(() => {
    const handleCallback = async () => {
      await checkSession();
      navigate('/dashboard');
    };

    handleCallback();
  }, [checkSession, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin mx-auto mb-4" />
        <p className="text-surface-600 dark:text-surface-400">Completing sign in...</p>
      </div>
    </div>
  );
}

export default AuthCallback;
