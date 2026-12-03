import { createContext, useContext, useEffect, useState } from 'react';
import { getGithubSession } from './authService';

export const githubAuthEnabled = import.meta.env.VITE_AUTH_PROVIDER === 'github';
export const authServer = ((import.meta.env.DEV && import.meta.env.VITE_DEV_SERVER_URL) || import.meta.env.VITE_SERVER_URL || '/room-api').replace(/\/$/, '');
const GithubContext = createContext(null);

export function GithubAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  async function checkUserAuth() {
    setLoading(true);
    try {
      const data = await getGithubSession(authServer);
      setUser(data.user);
      setError(null);
    } catch (failure) {
      setUser(null);
      setError({ type: failure.type || 'unavailable', message: failure.message || 'Cannot reach the sign-in service. Please try again.' });
    } finally { setLoading(false); }
  }
  useEffect(() => { checkUserAuth(); }, []);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') checkUserAuth(); };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);
  async function logout() {
    try {
      const response = await fetch(`${authServer}/api/auth/logout`, { method: 'POST', credentials: 'include' });
      if (!response.ok) throw new Error();
      setUser(null);
      window.location.assign('/');
    } catch { window.alert('Could not sign out. Please try again.'); }
  }
  return <GithubContext.Provider value={{ user, isAuthenticated: Boolean(user), isLoadingAuth: loading,
    isLoadingPublicSettings: false, authChecked: !loading, authError: error, appPublicSettings: null,
    checkUserAuth, checkAppState: checkUserAuth, logout,
    navigateToLogin: () => window.location.assign(`/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`),
  }}>{children}</GithubContext.Provider>;
}

export function useGithubAuth() { return useContext(GithubContext); }
