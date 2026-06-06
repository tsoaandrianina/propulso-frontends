import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { fetchCurrentUser } from '@/features/auth/services';
import { useAuth } from '@/hooks/use-auth';
import type { AuthUser } from '@/features/auth/sign-in/schemas';

export const useCurrentUserQuery = () => {
  const { accessToken, user, setUser } = useAuth();

  const { data, isLoading, isError } = useQuery<AuthUser, Error>({
    queryKey: ['current-user'],
    queryFn: fetchCurrentUser,
    enabled: !!accessToken && !user,
  });

  useEffect(() => {
    if (data) {
      setUser(data);
    }
  }, [data, setUser]);

  return {
    user: data,
    isLoading,
    isError,
  };
};
