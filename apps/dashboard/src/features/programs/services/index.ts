import api from '@/lib/axios';
import type { Program } from '../schemas';

export interface ProgramsResponse<T = Program> {
  data: T[];
  total: number;
  page: number;
  size: number;
}

export interface ProgramStatsResponse {
  totalPrograms: number;
  totalProgramsChangePercentage: number;
  totalProgramsChangeDirection: 'up' | 'down';
  activePrograms: number;
  availableUnits: number;
  totalUnits: number;
  totalRevenue: number | null;
  totalRevenueChangePercentage: number | null;
  totalRevenueChangeDirection: 'up' | 'down' | null;
}

export interface ProgramsQueryFilters {
  name?: string;
  city?: string;
  status?: string;
  year?: number;
  yearGte?: number;
  yearLte?: number;
}

const buildProgramsParams = (
  page: number,
  size: number,
  filters: ProgramsQueryFilters,
) => {
  return Object.fromEntries(
    Object.entries({ page, size, ...filters }).filter(([, value]) => {
      return value !== null && value !== undefined && value !== '';
    }),
  );
};

export const fetchPrograms = async (
  page: number,
  size: number,
  filters: ProgramsQueryFilters = {},
): Promise<ProgramsResponse> => {
  const response = await api.get('/programs', {
    params: buildProgramsParams(page, size, filters),
  });
  return response.data;
};

export const fetchProgramStats = async (): Promise<ProgramStatsResponse> => {
  const response = await api.get('/programs/stats');
  return response.data;
};

export const fetchProgramById = async (id: number): Promise<Program> => {
  const response = await api.get(`/programs/${id}`);
  return response.data;
};

export async function createProgram(formData: FormData) {
  const response = await api.post('/programs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function updateProgram(id: number, formData: FormData) {
  const response = await api.put(`/programs/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteProgram(id: number) {
  await api.delete(`/programs/${id}`);
}

export const fetchDeletedPrograms = async (
  page: number,
  size: number,
  filters: ProgramsQueryFilters = {},
): Promise<ProgramsResponse> => {
  const response = await api.get('/programs/deleted', {
    params: buildProgramsParams(page, size, filters),
  });
  return response.data;
};

export async function restoreProgram(id: number) {
  await api.post(`/programs/${id}/restore`);
}

export interface DvfBenchmarkResponse {
  codeInsee: string;
  totalTransactions: number;
  averagePricePerSqm: number | null;
  medianPricePerSqm: number | null;
  minPricePerSqm: number | null;
  maxPricePerSqm: number | null;
  averagePrice: number | null;
  averageSurface: number | null;
}

export interface ProgramProblemResponse {
  type: 'LOW_SALES_CONSTRUCTION' | 'LOW_SALES_DELIVERY_CRITICAL' | 'LOW_SALES_DELIVERY_WARNING';
  severity: 'critical' | 'warning';
  soldPercent: number;
  threshold: number;
  constructionPhase: string | null;
  deliveryDate: string | null;
}

export const fetchProgramProblems = async (id: number): Promise<ProgramProblemResponse[]> => {
  const response = await api.get<ProgramProblemResponse[]>(`/programs/${id}/problems`);
  return response.data;
};

export const fetchDvfBenchmark = async (codeInsee: string): Promise<DvfBenchmarkResponse> => {
  const response = await api.get<DvfBenchmarkResponse>('/programs/dvf-benchmark', {
    params: { codeInsee },
  });
  return response.data;
};
