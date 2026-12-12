import { AuthContext } from './useAuth';
import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';



export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Auth session check notice:', error.message);
        }
        if (mounted) {
          setSession(data?.session || null);
          setUser(data?.session?.user || null);
          setLoading(false);
        }
      } catch (err) {
        console.error('Unexpected auth initialization error:', err);
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    // Listen to real-time auth changes (sign-in, token refresh, sign-out)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, updatedSession) => {
        if (mounted) {
          if (_event === 'PASSWORD_RECOVERY' && !window.location.search.includes('reset=1')) {
            window.location.replace('/account?reset=1');
          }
          setSession(updatedSession || null);
          setUser(updatedSession?.user || null);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) {
      return {
        error: {
          message:
            'Supabase credentials are not configured yet. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.',
        },
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error };
      }

      setSession(data.session);
      setUser(data.user);
      return { data };
    } catch (err) {
      return {
        error: {
          message: err.message || 'An unexpected error occurred during sign in.',
        },
      };
    }
  };

  const signOut = async () => {
    try {
      const {error}=await supabase.auth.signOut();
      if(error) throw error;
      if(user) {
        for(const suffix of ['', '_attempt']) sessionStorage.removeItem('arp_checkout_v2_'+user.id+suffix);
      }
      setSession(null);
      setUser(null);
    } catch (err) {
      console.error('Error during signOut:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
