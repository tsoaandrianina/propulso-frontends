import { BASE_API_URL } from '@/constants';
import type { LoginResponse } from '../schemas';

export interface GoogleAuthPayload {
  token: string;
}

export const loginWithGoogle = async (payload: GoogleAuthPayload): Promise<LoginResponse> => {
  const response = await fetch(`${BASE_API_URL}/api/auth/google`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erreur lors de la connexion avec Google' }));
    throw new Error(error.message || 'Erreur lors de la connexion avec Google');
  }
  
  const data = await response.json();
  
  return data;
};

export const registerWithGoogle = async (payload: GoogleAuthPayload): Promise<LoginResponse> => {
  const response = await fetch(`${BASE_API_URL}/api/auth/google/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erreur lors de l\'inscription avec Google' }));
    throw new Error(error.message || 'Erreur lors de l\'inscription avec Google');
  }
  
  const data = await response.json();
  
  return data;
};

