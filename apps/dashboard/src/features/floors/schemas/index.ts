import { z } from 'zod';

export const floorSchema = z.object({
  id: z.number().int().nullable(),
  level: z.number().int(),
  name: z.string(),
});

export const floorFormSchema = z.object({
  level: z.coerce
    .number()
    .int('Le niveau doit être un nombre entier.'),
  name: z
    .string()
    .min(3, { message: 'Le nom doit comporter au moins 3 caractères.' })
    .max(20, { message: 'Le nom ne doit pas dépasser 20 caractères.' }),
  isEdit: z.boolean(),
})

export type FloorForm = z.infer<typeof floorFormSchema>;

export type Floor = z.infer<typeof floorSchema>;
