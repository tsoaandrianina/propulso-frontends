import { useRegister } from '@/hooks/api/mutation/use-register';
import { useGoogleRegister } from '@/hooks/api/mutation/use-google-register';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { type HTMLAttributes, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaBuilding } from 'react-icons/fa6';
import { useGoogleLogin as useGoogleOAuthLogin } from '@react-oauth/google';

type SignUpFormProps = HTMLAttributes<HTMLFormElement> & {
  onSuccess?: () => void;
};

const signUpFormSchema = z.object({
  firstName: z
    .string()
    .min(1, { message: 'Le prénom est requis' })
    .max(50, { message: 'Le prénom doit contenir moins de 50 caractères' }),
  lastName: z
    .string()
    .min(1, { message: 'Le nom est requis' })
    .max(50, { message: 'Le nom doit contenir moins de 50 caractères' }),
  email: z
    .string()
    .min(1, { message: "Veuillez entrer votre adresse email" })
    .email({ message: "Veuillez entrer une adresse email valide" }),
  companyName: z
    .string()
    .max(100, { message: 'Le nom de l\'entreprise doit contenir moins de 100 caractères' })
    .nullable(),
  password: z
    .string()
    .min(1, { message: 'Veuillez entrer votre mot de passe' })
    .min(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' }),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'Vous devez accepter les conditions',
  }),
});

type SignUpFormData = z.infer<typeof signUpFormSchema>;

export function SignUpForm({ className, onSuccess, ...props }: SignUpFormProps) {
  const { mutate: register, isPending, isSuccess } = useRegister();
  const { mutate: registerWithGoogle, isPending: isGooglePending } = useGoogleRegister();
  const [showPassword, setShowPassword] = useState(false);

  const googleOAuth = useGoogleOAuthLogin({
    onSuccess: (tokenResponse) => {
      // Envoyer le token au backend pour créer un nouveau compte
      if (tokenResponse.access_token) {
        registerWithGoogle({ token: tokenResponse.access_token });
      }
    },
    onError: () => {
      // L'erreur sera gérée par le hook useGoogleRegister
    },
  });

  const form = useForm<SignUpFormData>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      companyName: null,
      password: '',
      acceptTerms: false,
    },
  });
  const acceptTermsValue = form.watch('acceptTerms');

  // Appeler onSuccess quand l'inscription réussit
  useEffect(() => {
    if (isSuccess && onSuccess) {
      // Utiliser setTimeout pour s'assurer que le callback est appelé après le rendu
      const timer = setTimeout(() => {
        onSuccess();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onSuccess]);

  function onSubmit(data: SignUpFormData) {
    register({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      companyName: data.companyName === '' || data.companyName === null || data.companyName === undefined ? null : data.companyName,
      password: data.password,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={cn('space-y-5', className)} {...props}>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-sm font-medium text-dark-text-secondary mb-2">Prénom</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Jean"
                    className="w-full bg-dark-card border border-dark-border rounded-xl py-3 px-4 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-sm font-medium text-dark-text-secondary mb-2">Nom</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Dupont"
                    className="w-full bg-dark-card border border-dark-border rounded-xl py-3 px-4 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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
          name="companyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="block text-sm font-medium text-dark-text-secondary mb-2">
                Société (optionnel)
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaBuilding className="text-dark-text-secondary" />
                  </div>
                  <Input
                    placeholder="Votre société"
                    className="w-full bg-dark-card border border-dark-border rounded-xl py-3 pl-12 pr-4 text-white placeholder-white/90! focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => {
                      const value = e.target.value.trim();
                      field.onChange(value === '' ? null : value);
                    }}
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
              <p className="text-xs text-dark-text-secondary mt-2">
                Minimum 8 caractères avec majuscules, minuscules et chiffres
              </p>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="flex items-start space-x-2">
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    className="w-4 h-4 rounded border-dark-border bg-dark-card text-blue-600 focus:ring-2 focus:ring-blue-500 mt-1"
                  />
                  <label className="text-sm text-dark-text-secondary">
                    J&apos;accepte les{' '}
                    <a href="#" className="text-blue-400 hover:text-blue-300">
                      Conditions d&apos;Utilisation
                    </a>{' '}
                    et la{' '}
                    <a href="#" className="text-blue-400 hover:text-blue-300">
                      Politique de Confidentialité
                    </a>
                  </label>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full py-3 rounded-xl font-semibold text-white shadow-lg bg-linear-to-r from-[#667eea] to-[#764ba2] hover:opacity-90 hover:translate-y-[-2px] hover:shadow-[0_10px_25px_rgba(102,126,234,0.3)] transition-all disabled:cursor-not-allowed"
          disabled={isPending || !acceptTermsValue}
        >
          {isPending ? 'Création en cours...' : 'Créer mon Compte'}
        </Button>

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
          onClick={() => googleOAuth()}
          className="w-full bg-white hover:bg-gray-50 border border-gray-200 rounded-xl py-3 flex items-center justify-center space-x-3 font-medium text-gray-700 shadow-sm hover:translate-y-[-2px] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isPending || isGooglePending}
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
          <span>S&apos;inscrire avec Google</span>
        </button>
      </form>
    </Form>
  );
}

