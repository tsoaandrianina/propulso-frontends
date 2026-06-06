import { z } from 'zod';

export const registerFormSchema = z
  .object({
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
      .optional()
      .nullable()
      .transform((val) => (val === '' || val === null || val === undefined ? null : val)),
    password: z
      .string()
      .min(1, { message: 'Veuillez entrer votre mot de passe' })
      .min(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ['confirmPassword'],
  });

export const registerResponseSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  email: z.string().email(),
  role: z.string(),
});

export type RegisterPayload = z.infer<typeof registerFormSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;

