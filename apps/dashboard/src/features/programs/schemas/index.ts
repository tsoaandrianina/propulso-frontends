import { addressResponseSchema, companyResponseSchema } from '@/features/leads/schemas';
import { z } from 'zod';
import { isBefore, startOfDay } from 'date-fns';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const userResponseSchema = z.object({
  id: z.number().int(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  email: z.string().nullable(),
  role: z.string().nullable(),
});

const contactResponseSchema = z.object({
  id: z.number().int().nullable(),
  address: addressResponseSchema.nullable(),
  company: companyResponseSchema.nullable(),
});

const perspectiveResponseSchema = z.object({
  id: z.number().int().nullable().optional(),
  image: z.string().nullable(),
  background: z.boolean().nullable().optional(),
  programId: z.number().int().nullable().optional(),
});

export const programSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  slug: z.string(),
  video: z.string().nullable(),
  brochure: z.string().nullable(),
  description: z.string().nullable(),
  panorama: z.string().nullable(),
  city: z.string().nullable(),
  country: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  delivery: z.string().nullable(),
  createdBy: userResponseSchema.nullable(),
  updatedBy: userResponseSchema.nullable(),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
  status: z.string().nullable(),
  constructionPhase: z.string().nullable(),
  coverImage: z.string().nullable(),
  contact: contactResponseSchema,
  perspectives: z.array(perspectiveResponseSchema).nullable().optional(),
  totalUnits: z.number().int(),
  soldUnits: z.number().int(),
  revenue: z.number().nullable(),
  remainingByTypology: z.record(z.number().int()).nullable(),
  averagePricePerSqm: z.number().nullable(),
  averagePricePerSqmChangePercentage: z.number().nullable(),
  averagePricePerSqmChangeDirection: z.enum(['up', 'down']).nullable(),
  totalRemaining: z.number().int(),
  healthStatus: z.enum(['healthy', 'warning', 'critical']).nullable(),
  deletedAt: z.string().nullable().optional(),
});

export const programSchemaForm = z.object({
  id: z.number().int().nullable().optional(),
  name: z
    .string()
    .min(3, { message: 'Le nom doit comporter au moins 3 caractères.' })
    .max(100, { message: 'Le nom doit comporter au plus 100 caractères.' }),
  slug: z
    .string()
    .min(3, { message: 'Le slug doit comporter au moins 3 caractères.' })
    .max(50, { message: 'Le slug doit comporter au plus 50 caractères.' })
    .refine((value) => slugRegex.test(value), {
      message:
        'Le slug doit être en minuscules et ne peut contenir que des lettres, des chiffres et des tirets.',
    }),
  video: z
    .union([z.string(), z.instanceof(File)])
    .nullable()
    .optional()
    .refine(
      (value) => {
        if (typeof value === 'string') return true;
        if (value instanceof File) return value.type.startsWith('video/');
        return true;
      },
      { message: 'Le fichier doit être une vidéo valide.' },
    ),
  brochure: z
    .union([z.string(), z.instanceof(File)])
    .nullable()
    .optional()
    .refine(
      (value) => {
        if (typeof value === 'string') return true;
        if (value instanceof File) return value.type === 'application/pdf';
        return true;
      },
      { message: 'Le fichier doit être un PDF valide.' },
    ),
  description: z
    .string()
    .max(2000, { message: 'La description doit comporter au plus 2000 caractères.' })
    .optional(),
  panorama: z
    .string()
    .url({ message: 'Le lien panorama doit être une URL valide.' })
    .max(500, { message: 'Le lien panorama doit comporter au plus 500 caractères.' })
    .optional()
    .or(z.literal('')),
  city: z
    .string()
    .max(100, {
      message: 'Le nom de la ville doit comporter au plus 100 caractères.',
    })
    .optional(),
  country: z
    .string()
    .max(100, {
      message: 'Le nom du pays doit comporter au plus 100 caractères.',
    })
    .optional(),
  latitude: z
    .number({ invalid_type_error: 'La latitude doit être un nombre.' })
    .min(-90, { message: 'La latitude doit être supérieure ou égale à -90.' })
    .max(90, { message: 'La latitude doit être inférieure ou égale à 90.' })
    .optional(),
  longitude: z
    .number({ invalid_type_error: 'La longitude doit être un nombre.' })
    .min(-180, {
      message: 'La longitude doit être supérieure ou égale à -180.',
    })
    .max(180, {
      message: 'La longitude doit être inférieure ou égale à 180.',
    })
    .optional(),
  delivery: z
    .date()
    .optional()
    .refine(
      (value) =>
        !value ||
        !isBefore(startOfDay(value), startOfDay(new Date())),
      {
        message:
          "La date de livraison doit être supérieure ou égale au mois en cours.",
      },
    ),
  status: z
    .enum(['PRE_LAUNCH', 'MARKETING', 'UNDER_CONSTRUCTION'])
    .optional(),
  constructionPhase: z
    .enum(['PERMIT', 'FOUNDATIONS', 'STRUCTURE', 'FINISHING', 'DELIVERY'])
    .optional(),
  coverImage: z
    .union([z.string(), z.instanceof(File)])
    .optional()
    .refine(
      (value) => {
        if (typeof value === 'string') return true;
        if (value instanceof File) return value.type.startsWith('image/');
        return true;
      },
      { message: "L'image de couverture doit être un fichier image valide." },
    ),
  isEdit: z.boolean(),
});

export type ProgramForm = z.infer<typeof programSchemaForm>;
export type Program = z.infer<typeof programSchema>;
