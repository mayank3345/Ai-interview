import { useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from './api.js';
import { clearUser, setUser } from './features/auth/authSlice.js';
import { clearAnalyses } from './features/analyses/analysesSlice.js';
import AuthPage from './pages/AuthPage.jsx';
import WorkspacePage from './pages/WorkspacePage.jsx';

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    if (!localStorage.getItem('prepwise-token')) {
      setCheckingSession(false);
      return undefined;
    }

    api.get('/auth/me')
      .then(({ data }) => {
        if (isMounted) dispatch(setUser(data.user));
      })
      .catch(() => {
        localStorage.removeItem('prepwise-token');
        if (isMounted) dispatch(clearUser());
      })
      .finally(() => {
        if (isMounted) setCheckingSession(false);
      });

    return () => { isMounted = false; };
  }, [dispatch]);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/auth/me');
    dispatch(setUser(data.user));
  }, [dispatch]);

  const logout = useCallback(() => {
    localStorage.removeItem('prepwise-token');
    dispatch(clearUser());
    dispatch(clearAnalyses());
  }, [dispatch]);

  if (checkingSession) {
    return (
      <div className="loading-screen">
        <span className="brand-mark"><Sparkles size={17} /></span>
        <span className="spinner" />
      </div>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <WorkspacePage
      onLogout={logout}
      refreshUser={refreshUser}
    />
  );
}
