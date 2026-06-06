import { z } from 'zod';
import { userRoleSchema } from '@/features/users/data/schema';

export const authUserSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  email: z.string().email(),
  avatar: z.string().optional().nullable(),
  role: userRoleSchema,
});

export const loginFormSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Veuillez entrer votre adresse email" })
    .email({ message: "Veuillez entrer une adresse email valide" }),
  password: z
    .string()
    .min(1, { message: 'Veuillez entrer votre mot de passe' })
    .min(7, { message: 'Le mot de passe doit contenir au moins 7 caractères' }),
});

export const loginResponseSchema = z.object({
  token: z.string(),
  type: z.string(),
  user: authUserSchema,
});

export type LoginPayload = z.infer<typeof loginFormSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
