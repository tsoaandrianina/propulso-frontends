import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import SignIn from '@/features/auth/sign-in';

const signInSearchSchema = z.object({
  redirectTo: z.string().optional(),
});

export const Route = createFileRoute('/(auth)/sign-in')({
  validateSearch: (search) => {
    return signInSearchSchema.parse(search);
  },
  component: SignIn,
});
