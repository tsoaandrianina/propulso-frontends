import { createFileRoute } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { MAILBOX_OAUTH_POST_MESSAGE_TYPE } from '@/lib/mailbox-oauth-bridge';

/** Page invisible réservée au retour OAuth (popup) : postMessage vers l’onglet CRM puis fermeture. */
export const Route = createFileRoute('/_authenticated/mailbox-oauth-callback')({
  validateSearch: (search) => ({
    status: typeof search.status === 'string' ? search.status : undefined,
  }),
  component: MailboxOAuthCallbackPage,
});

function MailboxOAuthCallbackPage() {
  const { status } = Route.useSearch();
  const queryClient = useQueryClient();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (!status || notifiedRef.current) return;
    notifiedRef.current = true;

    if (typeof window !== 'undefined' && window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage(
          { type: MAILBOX_OAUTH_POST_MESSAGE_TYPE, status },
          window.location.origin,
        );
      } catch {
        /* ignore */
      }
      window.close();
      return;
    }

    if (status === 'success' || status === 'error') {
      void queryClient.invalidateQueries({ queryKey: ['email-integration-status'] });
    }
  }, [status, queryClient]);

  return (
    <div className="sr-only" aria-live="polite">
      {status ? 'Finalisation de la connexion e-mail…' : null}
    </div>
  );
}
