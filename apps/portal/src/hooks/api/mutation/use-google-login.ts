import type { GoogleAuthPayload } from '@/features/auth/sign-in/services/google-auth';
import { loginWithGoogle } from '@/features/auth/sign-in/services/google-auth';
import { useAuth } from '@/stores/authStore';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearch } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';

export const useGoogleLogin = () => {
  const router = useRouter();
  const search = useSearch({ from: '/(auth)/sign-in' });
  const { setAccessToken, setUser } = useAuth();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mutation = useMutation({
    mutationFn: (data: GoogleAuthPayload) => loginWithGoogle(data),
    onSuccess: (data) => {
      setAccessToken(data.token);
      setUser(data.user);

      timeoutRef.current = setTimeout(() => {
        const redirectTo = search?.redirectTo;
        if (redirectTo) {
          try {
            const decoded = decodeURIComponent(redirectTo);
            router.navigate({ to: decoded.startsWith('/') ? decoded : '/' });
          } catch {
            router.navigate({ to: '/' });
          }
        } else {
          router.navigate({ to: '/' });
        }
        timeoutRef.current = null;
      }, 1500);
    },
  });

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (mutation.isError && timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [mutation.isError]);

  return mutation;
};
