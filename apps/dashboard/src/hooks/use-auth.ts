import { useAuthStore } from '@/stores/authStore';

export const useAuth = () => {
  const {
    auth: { user, accessToken, setUser, setAccessToken, reset, lastLoginName },
  } = useAuthStore();
  return {
    user,
    accessToken,
    isAuthenticated: !!accessToken,
    lastLoginName,
    setUser,
    setAccessToken,
    logout: reset,
  };
};
