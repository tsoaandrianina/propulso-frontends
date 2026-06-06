import { z } from 'zod';

export const leadActivityResponseSchema = z.object({
  id: z.number().int().nullable(),
  activityType: z.string().nullable(),
  visitType: z.string().nullable(),
  activityStatus: z.string().nullable(),
  scheduledDate: z.string().nullable(),
  doneDate: z.string().nullable(),
  cancelledDate: z.string().nullable(),
  notes: z.string().nullable(),
});

export const leadOfferResponseSchema = z.object({
  id: z.number().int().nullable(),
  apartmentIds: z.array(z.number().int()).nullable(),
  status: z.string().nullable(),
  expiredAt: z.string().nullable(),
  signedAt: z.string().nullable(),
  depositedAt: z.string().nullable(),
  depositAmount: z.number().nullable(),
  cancelledAt: z.string().nullable(),
  doneAt: z.string().nullable(),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
  notes: z.string().nullable(),
});

export const financingStatusResponseSchema = z.object({
  id: z.number().int().nullable(),
  documentsReceived: z.boolean(),
  bankApproved: z.boolean(),
  notes: z.string().nullable(),
  monthlyIncome: z.number().nullable(),
  monthlyExpenses: z.number().nullable(),
  personalContribution: z.number().nullable(),
  contractType: z.string().nullable(),
  bankabilityScore: z.number().int().nullable(),
  bankabilityLevel: z.string().nullable(),
});

export const customerResponseSchema = z.object({
  id: z.number().int().nullable(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  image: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
});

export const leadResponseSchema = z.object({
  id: z.number().int().nullable(),
  customer: customerResponseSchema,
  nextPlannedActivity: leadActivityResponseSchema.nullable(),
  currentOffer: leadOfferResponseSchema.nullable(),
  financingStatus: financingStatusResponseSchema.nullable(),
  pipelineStage: z.string().nullable(),
  status: z.string().nullable(),
  buyerType: z.string(),
  source: z.string(),
  unitsCount: z.number().int().nullable(),
  budgetMin: z.number().nullable(),
  budgetMax: z.number().nullable(),
  offerAmount: z.number().nullable(),
  lossReason: z.string().nullable(),
  lossComment: z.string().nullable(),
  typologies: z.array(z.string()),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
  archived: z.boolean(),
});

export const leadColumnTotalsResponseSchema = z.object({
  pipelineStage: z.string(),
  potential: z.number().nullable(),
  signed: z.number().nullable(),
  value: z.number().nullable(),
  totalCards: z.number().int(),
});

export type LeadActivityResponse = z.infer<typeof leadActivityResponseSchema>;
export type LeadOfferResponse = z.infer<typeof leadOfferResponseSchema>;
export type FinancingStatusResponse = z.infer<typeof financingStatusResponseSchema>;
export type CustomerResponse = z.infer<typeof customerResponseSchema>;
export type LeadResponse = z.infer<typeof leadResponseSchema>;
export type LeadColumnTotalsResponse = z.infer<typeof leadColumnTotalsResponseSchema>;