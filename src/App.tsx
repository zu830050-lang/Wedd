import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { InvitationExperience } from './components/InvitationExperience';

type AppRoute =
  | { type: 'home' }
  | { type: 'invite'; token: string }
  | { type: 'admin' };

function parsePathname(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') {
    return { type: 'admin' };
  }
  if (clean.startsWith('/invite/')) {
    const token = decodeURIComponent(clean.slice('/invite/'.length));
    return { type: 'invite', token };
  }
  return { type: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parsePathname(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setRoute(parsePathname(path));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (route.type === 'admin') {
    return <AdminDashboard onNavigateHome={() => navigateTo('/')} />;
  }

  return (
    <InvitationExperience
      token={route.type === 'invite' ? route.token : null}
      onNavigateAdmin={() => navigateTo('/admin')}
      onNavigateHome={() => navigateTo('/')}
    />
  );
}
