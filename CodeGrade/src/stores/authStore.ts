import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthState } from '@/types';
import { supabase, isValidEmailDomain } from '@/lib/supabase';

interface AuthStore extends AuthState {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string, rollNumber?: string, role?: 'student' | 'teacher') => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, _get) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
          isLoading: false,
        }),

      setLoading: (isLoading) => set({ isLoading }),

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          if (!isValidEmailDomain(email)) {
            throw new Error('Only @thapar.edu email addresses are allowed.');
          }

          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) throw error;

          if (data.user) {
            // Fetch user profile from database
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('id', data.user.id)
              .single();

            const user: User = {
              id: data.user.id,
              email: data.user.email!,
              role: profile?.role || 'student',
              rollNumber: profile?.roll_number,
              fullName: profile?.full_name || data.user.email!.split('@')[0],
              avatarUrl: data.user.user_metadata?.avatar_url,
              createdAt: data.user.created_at,
              updatedAt: new Date().toISOString(),
            };

            set({ user, isAuthenticated: true, isLoading: false });
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      signup: async (email: string, password: string, fullName: string, rollNumber?: string, role: 'student' | 'teacher' = 'student') => {
        set({ isLoading: true });
        try {
          if (!isValidEmailDomain(email)) {
            throw new Error('Only @thapar.edu email addresses are allowed.');
          }

          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
                roll_number: rollNumber,
                role: role,
              },
            },
          });

          if (error) throw error;

          if (data.user) {
            // Create user profile in database
            const { error: profileError } = await supabase
              .from('users')
              .insert({
                id: data.user.id,
                email: data.user.email,
                full_name: fullName,
                roll_number: rollNumber,
                role: role,
              });

            if (profileError) console.error('Profile creation error:', profileError);

            const user: User = {
              id: data.user.id,
              email: data.user.email!,
              role: role,
              rollNumber: rollNumber,
              fullName: fullName,
              avatarUrl: data.user.user_metadata?.avatar_url,
              createdAt: data.user.created_at,
              updatedAt: new Date().toISOString(),
            };

            set({ user, isAuthenticated: true, isLoading: false });
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      loginWithGoogle: async () => {
        set({ isLoading: true });
        try {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              queryParams: {
                hd: 'thapar.edu',
              },
              redirectTo: `${window.location.origin}/auth/callback`,
            },
          });

          if (error) throw error;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await supabase.auth.signOut();
          set({ user: null, isAuthenticated: false, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      checkSession: async () => {
        set({ isLoading: true });
        try {
          const { data: { session } } = await supabase.auth.getSession();

          if (session?.user) {
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();

            const user: User = {
              id: session.user.id,
              email: session.user.email!,
              role: profile?.role || 'student',
              rollNumber: profile?.roll_number,
              fullName: profile?.full_name || session.user.email!.split('@')[0],
              avatarUrl: session.user.user_metadata?.avatar_url,
              createdAt: session.user.created_at,
              updatedAt: new Date().toISOString(),
            };

            set({ user, isAuthenticated: true, isLoading: false });
          } else {
            set({ user: null, isAuthenticated: false, isLoading: false });
          }
        } catch {
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      },
    }),
    {
      name: 'codegrade-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
