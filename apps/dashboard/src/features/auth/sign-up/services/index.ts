import { BASE_API_URL } from '@/constants';
import type { RegisterPayload, RegisterResponse } from '../schemas';

export const register = async (payload: RegisterPayload): Promise<RegisterResponse> => {
  const response = await fetch(`${BASE_API_URL}/api/users/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      companyName: payload.companyName || null,
      password: payload.password,
    }),
  });

  if (!response.ok) {
    let errorMessage = 'Erreur lors de l\'enregistrement';
    try {
      const errorData = await response.json();
      if (errorData.message) {
        errorMessage = errorData.message;
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      } else if (errorData.errors && Array.isArray(errorData.errors)) {
        errorMessage = errorData.errors.map((err: { message: string }) => err.message || err).join(', ');
      }
    } catch {
      // Si la réponse n'est pas du JSON, utiliser le message par défaut
      errorMessage = `Erreur ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  const data: RegisterResponse = await response.json();
  return data;
};

