import { useAuth } from '@/hooks/use-auth';
import { useCurrentUserQuery } from '@/hooks/api/query/use-current-user';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  useCurrentUserQuery();

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== '/sign-in') {
      let search = {};
      // Ne pas ajouter redirectTo si on accède à la page index
      if (location.pathname && location.pathname !== '/') {
        search = { redirectTo: location.pathname };
      }
      navigate({
        to: '/sign-in',
        search,
      });
    }
  }, [isAuthenticated, navigate, location]);

  return isAuthenticated ? children : null;
}
