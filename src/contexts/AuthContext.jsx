import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { isVerifiedAdminProfile } from '../lib/accessGuards';
import { AuthContext } from './authStore';

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(isSupabaseConfigured());
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!supabase) return;

    let active = true;

    async function loadSessionAndProfile(currentSession) {
      if (!active) return;
      setSession(currentSession);
      if (!currentSession?.user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('id, role, display_name')
        .eq('id', currentSession.user.id)
        .maybeSingle();

      if (active) {
        setProfile(data || null);
        setLoading(false);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      loadSessionAndProfile(data.session || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      loadSessionAndProfile(nextSession || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword = async (email, password) => {
    if (!supabase) {
      return {
        error: new Error(
          'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.'
        ),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error };

    const { data: userProfile } = await supabase
      .from('profiles')
      .select('id, role, display_name')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!isVerifiedAdminProfile(userProfile)) {
      await supabase.auth.signOut();
      return {
        error: new Error('Access denied: this account does not have an admin role.'),
      };
    }

    setProfile(userProfile);
    return { error: null };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        session,
        profile,
        isAdmin: isVerifiedAdminProfile(profile),
        supabaseReady: isSupabaseConfigured(),
        signInWithPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
