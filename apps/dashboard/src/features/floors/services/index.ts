import type { Floor } from '@/features/apartments/schemas';
import api from '@/lib/axios';
import type { ResponseModel } from '@/models';
import type { FloorForm } from '../schemas';

export const fetchFloors = async (
  page: number,
  size: number,
  name: string | null = null,
): Promise<ResponseModel<Floor>> => {
  const response = await api.get<ResponseModel<Floor>>('/floors', {
    params: {
      page,
      size,
      name,
    },
  });

  return response.data;
};

export async function createFloor(data: FloorForm) {
  const response = await api.post('/floors', data);
  return response.data;
}

export async function updateFloor(id: number, data: FloorForm) {
  const response = await api.put(`/floors/${id}`, data);
  return response.data;
}

export async function deleteFloor(id: number) {
  await api.delete(`/floors/${id}`);
}
