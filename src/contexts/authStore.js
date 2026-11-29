import { createContext, useContext } from 'react';

export const AuthContext = createContext({
  loading: true,
  session: null,
  profile: null,
  isAdmin: false,
  supabaseReady: false,
  signInWithPassword: async () => ({ error: new Error('Not initialized') }),
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
