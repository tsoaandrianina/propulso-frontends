import { useCurrentUserQuery } from '@/hooks/api/query/use-current-user';
import { useAuth } from '@/stores/authStore';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken } = useAuth();
  const isAuthenticated = !!accessToken;
  useCurrentUserQuery();

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== '/sign-in') {
      const search: { redirectTo?: string } = {};
      if (location.pathname && location.pathname !== '/') {
        search.redirectTo = location.pathname;
      }
      navigate({ to: '/sign-in', search });
    }
  }, [isAuthenticated, navigate, location]);

  return isAuthenticated ? <>{children}</> : null;
}
