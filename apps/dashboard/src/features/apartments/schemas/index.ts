import { floorSchema } from '@/features/floors/schemas';
import { programSchema } from '@/features/programs/schemas';
import { STATUS_LABELS, statuses } from '@workspace/ui/constants/status';
import { z } from 'zod';

export const fileSchema = z.object({
  id: z.number().int().nullable(),
  fileName: z.string(),
  originalFileName: z.string(),
  filePath: z.string(),
  fileSize: z.number().int(),
  fileType: z.enum(['IMAGE', 'PDF', 'VIDEO']),
  uploadedAt: z.string(),
});

export const orientationEnum = z.enum([
  'NORTH',
  'SOUTH',
  'EAST',
  'WEST',
  'NORTH_EAST',
  'NORTH_WEST',
  'SOUTH_EAST',
  'SOUTH_WEST',
  'THROUGH',
]);

// Base apartment schema with ref, price, and typology (reusable)
export const apartmentBaseSchema = z.object({
  ref: z.string(), // "A-302", "B-105", etc.
  price: z.number().optional().nullable(), // Unit price TTC in euros
  typology: z.string(), // T2, T3, T4, Penthouse, etc.
});

export const apartmentSchema = z.object({
  id: z.number().int().nullable(),
  program: programSchema,
  ...apartmentBaseSchema.shape,
  building: z.string().optional().nullable(),
  livingArea: z.number(),
  outdoorArea: z.number().optional().nullable(),
  orientation: orientationEnum.optional().nullable(),
  numberOfParkings: z.number().int().optional().nullable(),
  status: z.enum(statuses),
  floorPlans: z.array(fileSchema).optional().nullable(),
  renders: z.array(fileSchema).optional().nullable(),
  floorPlanPdf: fileSchema.optional().nullable(),
  floor: floorSchema,
  virtualTour: z.string().url().nullable().optional(),
  version: z.number().int().nullable().optional(),
});

export const apartmentFormSchema = z.object({
  programId: z
    .number({
      required_error: 'Le programme est requis.',
      invalid_type_error: 'Le programme doit être un nombre.',
    })
    .min(1, {
      message: 'Le programme doit être sélectionné.',
    }),
  ref: z
    .string()
    .min(3, { message: 'La référence doit comporter au moins 3 caractères.' }),
  building: z
    .string()
    .optional()
    .nullable(),
  typology: z
    .string()
    .min(1, { message: 'La typologie est requise.' }),
  livingArea: z
    .number({
      required_error: 'La surface habitable est requise.',
      invalid_type_error: 'La surface habitable doit être un nombre.',
    })
    .min(1, { message: 'La surface habitable doit être au moins 1 m².' }),
  outdoorArea: z
    .number()
    .min(0, { message: 'La surface extérieure doit être positive ou nulle.' })
    .optional()
    .nullable(),
  orientation: orientationEnum.optional().nullable(),
  numberOfParkings: z
    .number()
    .int()
    .min(0, { message: 'Le nombre de parkings doit être positif ou nul.' })
    .optional()
    .nullable(),
  price: z
    .number()
    .min(0, { message: 'Le prix doit être un nombre positif.' })
    .optional()
    .nullable(),
  status: z.enum(statuses, {
    errorMap: (issue, ctx) => {
      if (issue.code === z.ZodIssueCode.invalid_enum_value) {
        return {
          message: `Veuillez sélectionner un statut valide (${Object.values(STATUS_LABELS).join(', ')}).`,
        };
      }
      return { message: ctx.defaultError };
    },
  }),
  floorPlans: z.array(z.union([z.instanceof(File), fileSchema])).optional().nullable(),
  renders: z.array(z.union([z.instanceof(File), fileSchema])).optional().nullable(),
  floorPlanPdf: z.union([z.instanceof(File), fileSchema]).optional().nullable(),
  floorId: z
    .number({
      required_error: "L'étage est requis.",
      invalid_type_error: "L'étage doit être un nombre.",
    })
    .int({ message: "L'étage doit être un nombre entier." }),
  virtualTour: z
    .string()
    .url({ message: 'Le lien de la visite virtuelle doit être une URL valide.' })
    .max(2048, { message: 'Le lien de la visite virtuelle est trop long.' })
    .nullable()
    .optional(),
  version: z.number().int().nullable().optional(),
});

export type ApartmentForm = z.infer<typeof apartmentFormSchema>;

export type Apartment = z.infer<typeof apartmentSchema>;

export type Floor = z.infer<typeof floorSchema>;

export type FileMedia = z.infer<typeof fileSchema>;
