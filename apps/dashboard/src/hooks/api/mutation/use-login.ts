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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: LoginPayload) => login(data),
    onSuccess: (data) => {
      setAccessToken(data.token, rememberMe);
      setUser(data.user);
      
      // Attendre 1.5 secondes pour afficher le message de bienvenue avant la redirection
      timeoutRef.current = setTimeout(() => {
        // Rediriger vers redirectTo si présent, sinon vers la page d'accueil
        const redirectTo = search?.redirectTo;
        
        if (redirectTo) {
          try {
            // Décoder l'URL encodée
            const decodedPath = decodeURIComponent(redirectTo);
            if (decodedPath.startsWith('/')) {
              router.navigate({ to: decodedPath });
            } else {
              router.navigate({ to: '/' });
            }
          } catch {
            // En cas d'erreur, rediriger vers la page d'accueil
            router.navigate({ to: '/' });
          }
        } else {
          router.navigate({ to: '/' });
        }
        timeoutRef.current = null;
      }, 1500);
    },
  });

  // Cleanup du timeout si le composant est démonté
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  // Cleanup du timeout si la mutation échoue
  useEffect(() => {
    if (mutation.isError && timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [mutation.isError]);

  return {
    ...mutation,
    rememberMe,
    setRememberMe,
  };
};
