import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import { useAuth } from '@/hooks/use-auth';
import AuthLayout from '../auth-layout';
import { UserAuthForm } from './components/user-auth-form';
import { SignUpForm } from './components/sign-up-form';
import { useNavigate, useSearch } from '@tanstack/react-router';

export default function SignIn() {
  const { user, isAuthenticated, lastLoginName } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ from: '/(auth)/sign-in' });
  const userName = user
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`.trim()
    : '';
  const [activeTab, setActiveTab] = useState('login');

  const fallbackName = lastLoginName?.trim() || '';
  const redirectTo = search?.redirectTo;

  useEffect(() => {
    if (!isAuthenticated) return;

    let destination = '/';
    if (redirectTo) {
      try {
        const decodedPath = decodeURIComponent(redirectTo);
        if (decodedPath.startsWith('/')) {
          destination = decodedPath;
        }
      } catch {
        destination = '/';
      }
    }

    navigate({ to: destination, replace: true });
  }, [isAuthenticated, navigate, redirectTo]);

  return (
    <AuthLayout>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {isAuthenticated && userName ? (
            <h2 className="text-3xl font-bold text-white mb-2">Bon Retour, {userName}</h2>
          ) : activeTab === 'login' ? (
            <h2 className="text-3xl font-bold text-white mb-2">
              {fallbackName ? `Bon Retour, ${fallbackName}` : 'Se connecter'}
            </h2>
          ) : (
            <h2 className="text-3xl font-bold text-white mb-2">Créer un Compte</h2>
          )}
          <p className="text-dark-text-secondary">
            {isAuthenticated && userName
              ? 'Veuillez entrer vos identifiants pour accéder à votre tableau de bord'
              : activeTab === 'login'
                ? 'Veuillez entrer vos identifiants pour accéder à votre tableau de bord'
                : 'Créez votre compte pour commencer à utiliser Propulso'}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-dark-card rounded-xl p-1 border border-dark-border">
            <TabsTrigger
              value="login"
              className="data-[state=active]:bg-linear-to-r data-[state=active]:from-[#667eea] data-[state=active]:to-[#764ba2] data-[state=active]:text-white data-[state=inactive]:text-dark-text-secondary hover:text-white transition-all py-3 px-6 rounded-lg font-medium text-sm"
            >
              Connexion
            </TabsTrigger>
            <TabsTrigger
              value="signup"
              className="data-[state=active]:bg-linear-to-r data-[state=active]:from-[#667eea] data-[state=active]:to-[#764ba2] data-[state=active]:text-white data-[state=inactive]:text-dark-text-secondary hover:text-white transition-all py-3 px-6 rounded-lg font-medium text-sm"
            >
              Créer un Compte
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-6">
            <UserAuthForm />
          </TabsContent>

          <TabsContent value="signup" className="mt-6">
            <SignUpForm onSuccess={() => setActiveTab('login')} />
          </TabsContent>
        </Tabs>
      </div>
    </AuthLayout>
  );
}
