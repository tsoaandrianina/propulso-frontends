import { BASE_API_URL } from '@/constants';
import type { LoginPayload, LoginResponse } from '../schemas';

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${BASE_API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data: LoginResponse = await response.json();
  return data;
};
