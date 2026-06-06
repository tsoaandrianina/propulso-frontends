import { AuthLayout } from '@workspace/ui/components/auth-layout';
import { useEffect } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useAuth } from '@/stores/authStore';
import { UserAuthForm } from './components/user-auth-form';

export default function SignIn() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ from: '/(auth)/sign-in' });
  const isAuthenticated = !!accessToken;
  const userName = user ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`.trim() : '';
  const redirectTo = search?.redirectTo;

  useEffect(() => {
    if (!isAuthenticated) return;

    let destination = '/';
    if (redirectTo) {
      try {
        const decoded = decodeURIComponent(redirectTo);
        if (decoded.startsWith('/')) destination = decoded;
      } catch {
        destination = '/';
      }
    }
    navigate({ to: destination, replace: true });
  }, [isAuthenticated, navigate, redirectTo]);

  return (
    <AuthLayout
      heroTitle={<>Votre espace<br />client Propulso</>}
      heroSubtitle="Accédez à votre espace personnalisé pour suivre vos projets immobiliers."
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            {isAuthenticated && userName ? `Bon Retour, ${userName}` : 'Se connecter'}
          </h2>
          <p className="text-dark-text-secondary">
            Veuillez entrer vos identifiants pour accéder à votre espace
          </p>
        </div>
        <UserAuthForm />
      </div>
    </AuthLayout>
  );
}
