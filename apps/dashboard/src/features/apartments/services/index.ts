import api from '@/lib/axios';
import type { Apartment } from '../schemas';
import { mockApartmentData } from '../schemas/data';

export interface ApartmentsResponse {
  data: Apartment[];
  total: number;
  page: number;
  size: number;
}

export const fetchApartments = async (
  page: number,
  size: number,
  filter: string | null = null,
  programId?: number,
  typologies?: string[] | null,
  minPrice?: number | null,
  maxPrice?: number | null,
  status?: string | null,
): Promise<ApartmentsResponse> => {
  const response = await api.get<ApartmentsResponse>('/apartments', {
    params: {
      page,
      size,
      filter,
      programId,
      typologies: typologies && typologies.length ? typologies.join(',') : undefined,
      minPrice: minPrice ?? undefined,
      maxPrice: maxPrice ?? undefined,
      status: status ?? undefined,
    },
  });

  return response.data;
};

export const fetchApartmentById = async (id: number): Promise<Apartment> => {
  console.log(id);
  // Pour l'instant, retourner les données statiques
  // TODO: Remplacer par un appel API réel quand le backend sera prêt
  await new Promise((resolve) => setTimeout(resolve, 300)); // Simuler un délai réseau
  return mockApartmentData;
};

export async function createApartment(data: FormData) {
  const response = await api.post('/apartments', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function updateApartment(
  id: number,
  data: FormData,
): Promise<Apartment> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const response = await api.put(`/apartments/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
export async function deleteApartment(id: number): Promise<void> {
  await api.delete(`/apartments/${id}`);
  return;
}

export interface ApartmentImportItem {
  ref: string;
  building?: string;
  typology: string;
  livingArea?: number;
  outdoorArea?: number;
  orientation?: string;
  numberOfParkings?: number;
  price?: number;
  status?: string;
  floor?: string;
}

export interface ApartmentImportValidationError {
  rowIndex: number;
  errors: string[];
}

export interface ApartmentImportValidationResult {
  valid: boolean;
  errors: ApartmentImportValidationError[];
}

export async function validateApartmentImport(
  programId: number,
  apartments: ApartmentImportItem[],
  updateDuplicates = false,
): Promise<ApartmentImportValidationResult> {
  const response = await api.post(
    `/apartments/import/program/${programId}/validate`,
    { apartments, updateDuplicates },
  );
  return response.data;
}

export async function importApartments(
  programId: number,
  apartments: ApartmentImportItem[],
  updateDuplicates = false,
): Promise<Apartment[]> {
  const response = await api.post(`/apartments/import/program/${programId}`, {
    apartments,
    updateDuplicates,
  });
  return response.data;
}
