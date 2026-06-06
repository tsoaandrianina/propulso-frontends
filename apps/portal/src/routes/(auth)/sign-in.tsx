import { createFileRoute } from '@tanstack/react-router';
import SignIn from '@/features/auth/sign-in';

export const Route = createFileRoute('/(auth)/sign-in')({
  validateSearch: (search: Record<string, unknown>): { redirectTo?: string } => ({
    redirectTo: typeof search.redirectTo === 'string' ? search.redirectTo : undefined,
  }),
  component: SignIn,
});
