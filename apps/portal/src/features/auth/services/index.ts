import api from '@/lib/axios';
import type { AuthUser } from '@/features/auth/sign-in/schemas';

export const fetchCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get('/users/me');
  return response.data;
};
