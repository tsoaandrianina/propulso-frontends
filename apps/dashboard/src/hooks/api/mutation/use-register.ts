import { useRef, useEffect } from 'react';
import type { RegisterPayload } from '@/features/auth/register/schemas';
import { register } from '@/features/auth/register/services';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';

export const useRegister = () => {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const mutation = useMutation({
    mutationFn: (data: RegisterPayload) => register(data),
    onSuccess: () => {
      toast.success('Compte créé avec succès !');
      // Rediriger vers la page de connexion seulement si on n'est pas déjà sur cette page
      const currentPath = router.state.location.pathname;
      if (currentPath !== '/sign-in') {
        timeoutRef.current = setTimeout(() => {
          router.navigate({ to: '/sign-in' });
          timeoutRef.current = null;
        }, 1500);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erreur lors de la création du compte');
    },
  });

  // Nettoyer le timeout si le composant est démonté
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  return mutation;
};

