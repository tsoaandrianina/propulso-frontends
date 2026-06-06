import { handleServerError } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { ThemeProvider } from '@workspace/ui/context/theme-context';
import { AxiosError } from 'axios';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { GOOGLE_CLIENT_ID } from '@/constants';
import { FontProvider } from './context/font-context';
import './index.css';
import { routeTree } from './routeTree.gen';
import type { MailboxIntegrationStatus } from '@/features/leads/services';
import {
  MAILBOX_OAUTH_LINKED_EVENT,
  MAILBOX_OAUTH_POST_MESSAGE_TYPE,
} from '@/lib/mailbox-oauth-bridge';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount: number, error) => {
        if (import.meta.env.DEV) console.log({ failureCount, error });

        if (failureCount >= 0 && import.meta.env.DEV) return false;
        if (failureCount > 3 && import.meta.env.PROD) return false;

        return !(
          error instanceof AxiosError &&
          [401, 403].includes(error.response?.status ?? 0)
        );
      },
      refetchOnWindowFocus: import.meta.env.PROD,
      staleTime: 10 * 1000,
    },
    mutations: {
      onError: (error) => {
        handleServerError(error);
        if (error instanceof AxiosError) {
          if (error.response?.status === 304) {
            toast.error('Content not modified');
          }

          if (error.response?.status === 409) {
            toast.error(
              error.response.data?.error ??
                'Un conflit a été détecté. Veuillez recharger et réessayer.',
            );
          }
        }
      },
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          toast.error('Session expirée, veuillez vous reconnecter');
          useAuthStore.getState().auth.reset();
          const currentHref = router.state.location.href;
          const currentPath = currentHref.startsWith('http')
            ? `${new URL(currentHref).pathname}${new URL(currentHref).search}`
            : currentHref;
          if (!currentPath.startsWith('/sign-in')) {
            router.navigate({ to: '/sign-in', search: { redirectTo: currentPath } });
          }
        }

        if (error.response?.status === 500) {
          toast.error('Erreur interne du serveur');
          router.navigate({ to: '/500' });
        }

        if (error.response?.status === 403) {
          router.navigate({ to: '/403', replace: true });
        }
      }
    },
  }),
});

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
});

/** Popup OAuth : refetch statut boîte, toast, puis ouverture auto de la messagerie lead (voir MAILBOX_OAUTH_LINKED_EVENT). */
if (typeof window !== 'undefined') {
  window.addEventListener('message', (event: MessageEvent) => {
    if (event.origin !== window.location.origin) return;
    const data = event.data as { type?: string; status?: string } | null;
    if (!data || data.type !== MAILBOX_OAUTH_POST_MESSAGE_TYPE || !data.status) return;
    void (async () => {
      await queryClient.refetchQueries({ queryKey: ['email-integration-status'] });
      if (data.status === 'success') {
        toast.success('Boîte e-mail connectée.');
        const st = queryClient.getQueryData<MailboxIntegrationStatus>(['email-integration-status']);
        if (st?.linked) {
          window.dispatchEvent(new Event(MAILBOX_OAUTH_LINKED_EVENT));
        }
      } else if (data.status === 'error') {
        toast.error('La connexion e-mail a échoué.');
      } else if (data.status === 'oauth-start-missing' || data.status === 'oauth-start-invalid') {
        toast.error('Lien de connexion invalide ou expiré. Réessayez depuis le CRM.');
      }
    })();
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          defaultTheme="dark"
          storageKey="propulso-ui-theme"
        >
          <FontProvider>
            <RouterProvider router={router} />
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
);
