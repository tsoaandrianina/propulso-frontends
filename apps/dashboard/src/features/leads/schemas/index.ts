import { z } from 'zod';
import {
  leadResponseSchema,
  leadColumnTotalsResponseSchema,
  type LeadResponse,
  type LeadColumnTotalsResponse,
} from './lead-response';

// Address response schema (nested in ContactResponse)
export const addressResponseSchema = z.object({
  street: z.string().nullable(),
  city: z.string().nullable(),
  zip: z.string().nullable(),
  country: z.string().nullable(),
});

// Person response schema (nested in ContactResponse)
export const personResponseSchema = z.object({
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  civility: z.string().nullable(),
});

// Company response schema (nested in ContactResponse)
export const companyResponseSchema = z.object({
  id: z.number().int().nullable(),
  name: z.string().nullable(),
  website: z.string().nullable(),
  description: z.string().nullable(),
  logo: z.string().nullable(),
});

// Contact response schema (matches backend ContactResponse)
export const contactSchema = z.object({
  id: z.number().int().nullable(),
  type: z.string(),
  email: z.string().email(),
  phone: z.string().nullable(),
  address: addressResponseSchema.nullable(),
  person: personResponseSchema.nullable(),
  company: companyResponseSchema.nullable(),
});

// Contact form schema (matches backend ContactRequest - flattened structure)
export const contactFormSchema = z.object({
  type: z.string().min(1, { message: 'Le type est requis.' }),
  email: z
    .string()
    .min(1, { message: "L'email est requis." })
    .email({ message: "L'email est invalide." }),
  phone: z.string().optional(),
  // Address fields (flattened)
  street: z.string().optional(),
  city: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
  // Person fields (flattened)
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  civility: z.string().optional(),
  // Company fields (only name, website, logo, description - no email, phone, address)
  companyName: z.string().optional(),
  companyWebsite: z.string().optional(),
  companyLogo: z.union([z.instanceof(File), z.string()]).optional().nullable(),
  companyDescription: z.string().optional(),
  isEdit: z.boolean(),
}).refine(
  (data) => {
    // Si type = 'person', lastName est requis
    if (data.type === 'person') {
      return data.lastName && data.lastName.trim().length > 0;
    }
    // Si type = 'company', companyName est requis
    if (data.type === 'company') {
      return data.companyName && data.companyName.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Le nom est requis pour une personne.',
    path: ['lastName'],
  }
).refine(
  (data) => {
    // Si type = 'company', companyName est requis
    if (data.type === 'company') {
      return data.companyName && data.companyName.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Le nom de l\'entreprise est requis.',
    path: ['companyName'],
  }
);

export const leadFormSchema = z.object({
  customerMode: z.enum(['new', 'existing']),
  customerId: z.number().int().optional().nullable(),
  customerFirstName: z.string().max(100).optional(),
  customerLastName: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .string()
      .max(100, { message: 'Le nom ne doit pas dépasser 100 caractères.' })
      .optional(),
  ),
  customerEmail: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .string()
      .email({ message: "L'email du client est invalide." })
      .optional(),
  ),
  customerPhone: z.string().optional(),
  pipelineStage: z.string().optional(),
  status: z.string().optional(),
  buyerType: z.string().min(1, { message: "Le type d'acheteur est requis." }),
  source: z.string().min(1, { message: 'La source est requise.' }),
  unitsCount: z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z
      .coerce
      .number()
      .int()
      .min(1, { message: "Le nombre d'unités doit être supérieur à 0." })
      .optional(),
  ),
  budgetMin: z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z.coerce.number().min(0, { message: 'Le budget minimum doit être positif.' }).optional(),
  ),
  budgetMax: z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z.coerce.number().min(0, { message: 'Le budget maximum doit être positif.' }).optional(),
  ),
  offerAmount: z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z.coerce.number().optional(),
  ),
  typologies: z.array(z.string()).optional(),
}).superRefine((data, ctx) => {
  if (data.customerMode === 'existing') {
    if (!data.customerId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Sélectionnez un client existant.',
        path: ['customerId'],
      });
    }
    return;
  }
  if (!data.customerLastName || data.customerLastName.trim() === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Le nom du client est requis.',
      path: ['customerLastName'],
    });
  }
  if (!data.customerEmail || data.customerEmail.trim() === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "L'email du client est requis.",
      path: ['customerEmail'],
    });
  }
  if (data.budgetMin !== undefined && data.budgetMax !== undefined && data.budgetMin > data.budgetMax) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Le budget minimum ne peut pas être supérieur au budget maximum.',
      path: ['budgetMin'],
    });
  }
});

export const typologyResponseSchema = z.object({
  id: z.number().int(),
  code: z.string(),
});

export type ContactForm = z.infer<typeof contactFormSchema>;
export type LeadForm = z.infer<typeof leadFormSchema>;
export type TypologyResponse = z.infer<typeof typologyResponseSchema>;
export type Lead = LeadResponse;
export type Contact = z.infer<typeof contactSchema>;

export const leadSchema = leadResponseSchema;
export {
  leadResponseSchema,
  leadColumnTotalsResponseSchema,
  type LeadResponse,
  type LeadColumnTotalsResponse,
};
