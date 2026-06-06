import { ACCESS_TOKEN } from '@/constants';
import type { AuthUser } from '@/features/auth/sign-in/schemas';
import Cookies from 'js-cookie';
import { create } from 'zustand';

const LAST_LOGIN_NAME_KEY = 'last_login_name';

const getStoredLastLoginName = () => {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(LAST_LOGIN_NAME_KEY) ?? '';
};

const buildDisplayName = (user: AuthUser) =>
  `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`.trim();

interface AuthState {
  auth: {
    user: AuthUser | null;
    setUser: (user: AuthUser | null) => void;
    accessToken: string;
    setAccessToken: (accessToken: string, rememberMe?: boolean) => void;
    resetAccessToken: () => void;
    reset: () => void;
    lastLoginName: string;
    setLastLoginName: (name: string) => void;
  };
}

export const useAuthStore = create<AuthState>()((set) => {
  const cookieState = Cookies.get(ACCESS_TOKEN);
  const initToken = cookieState ? JSON.parse(cookieState) : '';
  return {
    auth: {
      user: null,
      setUser: (user) =>
        set((state) => {
          if (!user) {
            return { ...state, auth: { ...state.auth, user } };
          }
          const lastLoginName = buildDisplayName(user);
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(LAST_LOGIN_NAME_KEY, lastLoginName);
          }
          return {
            ...state,
            auth: { ...state.auth, user, lastLoginName },
          };
        }),
      accessToken: initToken,
      setAccessToken: (accessToken, rememberMe = false) =>
        set((state) => {
          const cookieOptions = rememberMe ? { expires: 30 } : {};
          Cookies.set(
            ACCESS_TOKEN,
            JSON.stringify(accessToken),
            cookieOptions,
          );
          return { ...state, auth: { ...state.auth, accessToken } };
        }),
      resetAccessToken: () =>
        set((state) => {
          Cookies.remove(ACCESS_TOKEN);
          return { ...state, auth: { ...state.auth, accessToken: '' } };
        }),
      reset: () =>
        set((state) => {
          Cookies.remove(ACCESS_TOKEN);
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          };
        }),
      lastLoginName: getStoredLastLoginName(),
      setLastLoginName: (name) =>
        set((state) => {
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(LAST_LOGIN_NAME_KEY, name);
          }
          return { ...state, auth: { ...state.auth, lastLoginName: name } };
        }),
    },
  };
});

export const useAuth = () => useAuthStore((state) => state.auth);

export const getAccessToken = () => {
  const cookieState = Cookies.get(ACCESS_TOKEN);
  return cookieState ? JSON.parse(cookieState) : undefined;
};
