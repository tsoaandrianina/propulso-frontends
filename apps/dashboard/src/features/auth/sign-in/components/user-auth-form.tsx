import { PasswordInput } from '@/components/password-input';
import { useLogin } from '@/hooks/api/mutation/use-login';
import { useGoogleLogin } from '@/hooks/api/mutation/use-google-login';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { Button } from '@workspace/ui/components/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@workspace/ui/components/form';
import { Input } from '@workspace/ui/components/input';
import { cn } from '@workspace/ui/lib/utils';
import { type HTMLAttributes, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa6';
import { useGoogleLogin as useGoogleOAuthLogin } from '@react-oauth/google';
import { loginFormSchema, type LoginPayload } from '../schemas';

type UserAuthFormProps = HTMLAttributes<HTMLFormElement>;

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
  const {
    mutate: login,
    isPending,
    isError,
    isSuccess,
    rememberMe,
    setRememberMe,
  } = useLogin();
  const { mutate: loginWithGoogle, isPending: isGooglePending, isError: isGoogleError } = useGoogleLogin();
  const [showPassword, setShowPassword] = useState(false);

  const googleOAuth = useGoogleOAuthLogin({
    onSuccess: (tokenResponse) => {
      // Envoyer le token au backend
      if (tokenResponse.access_token) {
        loginWithGoogle({ token: tokenResponse.access_token });
      }
    },
    onError: () => {
      // L'erreur sera gérée par le hook useGoogleLogin
    },
  });

  const form = useForm<LoginPayload>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  function onSubmit(data: LoginPayload) {
    login(data);
  }

  const handleGoogleLogin = () => {
    googleOAuth();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={cn('space-y-5', className)} {...props}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block text-sm font-medium text-dark-text-secondary mb-2">Adresse Email</FormLabel>
              <FormControl>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaEnvelope className="text-dark-text-secondary" />
                  </div>
                  <Input
                    placeholder="vous@exemple.com"
                    className="w-full bg-dark-card border border-dark-border rounded-xl py-3 pl-12 pr-4 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
                    {...field}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block text-sm font-medium text-dark-text-secondary mb-2">Mot de Passe</FormLabel>
              <FormControl>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaLock className="text-dark-text-secondary" />
                  </div>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="w-full bg-dark-card border border-dark-border rounded-xl py-3 pl-12 pr-12 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    {showPassword ? (
                      <FaEyeSlash className="text-dark-text-secondary hover:text-white transition-colors" />
                    ) : (
                      <FaEye className="text-dark-text-secondary hover:text-white transition-colors" />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="w-4 h-4 rounded border-dark-border bg-dark-card text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-dark-text-secondary">Se souvenir de moi</span>
          </label>
          <Link to="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
            Mot de passe oublié ?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full py-3 rounded-xl font-semibold text-white shadow-lg bg-linear-to-r from-[#667eea] to-[#764ba2] hover:opacity-90 hover:translate-y-[-2px] hover:shadow-[0_10px_25px_rgba(102,126,234,0.3)] transition-all"
          disabled={isPending || isSuccess}
        >
          {isSuccess ? 'Connexion réussie...' : isPending ? 'Connexion en cours...' : 'Se Connecter'}
        </Button>

        {(isError || isGoogleError) && (
          <p className="text-red-500 text-sm text-center">
            {isError ? "Nom d'utilisateur ou mot de passe incorrect." : "Erreur lors de la connexion avec Google."}
          </p>
        )}

        {isSuccess && (
          <p className="text-green-500 text-sm text-center animate-pulse">
            Redirection en cours...
          </p>
        )}

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dark-border"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-dark-bg text-dark-text-secondary">Ou continuer avec</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full bg-white hover:bg-gray-50 border border-gray-200 rounded-xl py-3 flex items-center justify-center space-x-3 font-medium text-gray-700 shadow-sm hover:translate-y-[-2px] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isPending || isGooglePending || isSuccess}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19.9895 10.1871C19.9895 9.36767 19.9214 8.76973 19.7742 8.14966H10.1992V11.848H15.8195C15.7062 12.7671 15.0943 14.1512 13.7346 15.0813L13.7155 15.2051L16.7429 17.4969L16.9527 17.5174C18.879 15.7789 19.9895 13.221 19.9895 10.1871Z"
              fill="#4285F4"
            />
            <path
              d="M10.1993 19.9313C12.9527 19.9313 15.2643 19.0454 16.9527 17.5174L13.7346 15.0813C12.8734 15.6682 11.7176 16.0779 10.1993 16.0779C7.50243 16.0779 5.21352 14.3395 4.39759 11.9366L4.27799 11.9466L1.13003 14.3273L1.08887 14.4391C2.76588 17.6945 6.21061 19.9313 10.1993 19.9313Z"
              fill="#34A853"
            />
            <path
              d="M4.39748 11.9366C4.18219 11.3166 4.05759 10.6521 4.05759 9.96565C4.05759 9.27909 4.18219 8.61473 4.38615 7.99466L4.38045 7.8626L1.19304 5.44366L1.08875 5.49214C0.397576 6.84305 0.000976562 8.36008 0.000976562 9.96565C0.000976562 11.5712 0.397576 13.0882 1.08875 14.4391L4.39748 11.9366Z"
              fill="#FBBC05"
            />
            <path
              d="M10.1993 3.85336C12.1142 3.85336 13.406 4.66168 14.1425 5.33717L17.0207 2.59107C15.253 0.985496 12.9527 0 10.1993 0C6.2106 0 2.76588 2.23672 1.08887 5.49214L4.38626 7.99466C5.21352 5.59183 7.50242 3.85336 10.1993 3.85336Z"
              fill="#EB4335"
            />
          </svg>
          <span>{isGooglePending ? 'Connexion en cours...' : 'Se connecter avec Google'}</span>
        </button>
      </form>
    </Form>
  );
}
