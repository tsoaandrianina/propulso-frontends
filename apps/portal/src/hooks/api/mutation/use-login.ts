import type { LoginPayload } from '@/features/auth/sign-in/schemas';
import { login } from '@/features/auth/sign-in/services';
import { useAuth } from '@/stores/authStore';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';

export const useLogin = () => {
  const router = useRouter();
  const search = useSearch({ from: '/(auth)/sign-in' });
  const { setAccessToken, setUser } = useAuth();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: LoginPayload) => login(data),
    onSuccess: (data) => {
      setAccessToken(data.token, rememberMe);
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

  return { ...mutation, rememberMe, setRememberMe };
};
