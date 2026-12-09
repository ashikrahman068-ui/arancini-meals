import { useEffect, useState } from 'react';
import PageNotFound from '@/lib/PageNotFound';

// /login is served by the platform, not by this app. If the app ever renders here,
// an outdated offline cache intercepted the request: clear it and load the real page.
export default function LoginRecovery() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('login_reload')) {
      sessionStorage.removeItem('login_reload');
      setFailed(true);
      return;
    }
    sessionStorage.setItem('login_reload', '1');
    (async () => {
      const registrations = (await navigator.serviceWorker?.getRegistrations()) || [];
      await Promise.all(registrations.map((registration) => registration.unregister()));
      window.location.reload();
    })();
  }, []);

  if (failed) return <PageNotFound />;

  return (
    <div className="fixed inset-0 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
    </div>
  );
}