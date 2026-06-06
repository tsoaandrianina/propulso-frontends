"use client";

import { useMemo } from 'react';
import { cn } from '@workspace/ui/lib/utils';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { Badge } from '@workspace/ui/components/badge';
import type { LeadEmailMessageResponse } from '@/features/leads/services';
import { formatAppZoneDateTimeLabel } from '@/lib/date-time';
import { BASE_API_URL } from '@/constants';

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Document minimal pour srcDoc : HTML déjà nettoyé côté API (Jsoup) ; iframe sandbox en plus. */
function buildEmailSrcDoc(bodyHtml: string | undefined, bodyTextFallback: string | undefined) {
  const inner =
    bodyHtml?.trim() ||
    `<pre style="white-space:pre-wrap;font-family:system-ui,sans-serif;margin:0;">${escapeHtml(bodyTextFallback || '')}</pre>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>body{margin:12px;font-family:system-ui,sans-serif;font-size:14px;line-height:1.45;color:#111;}</style></head><body>${inner}</body></html>`;
}

export interface MailMessageDetailProps {
  message: LeadEmailMessageResponse | null;
  className?: string;
}

export function MailMessageDetail({ message, className }: MailMessageDetailProps) {
  const srcDoc = useMemo(
    () =>
      message ? buildEmailSrcDoc(message.bodyHtml, message.bodyText) : '',
    [message],
  );

  if (!message) {
    return (
      <div
        className={cn(
          'flex h-full min-h-[200px] flex-col items-center justify-center gap-2 px-6 text-center text-sm text-dark-text-secondary',
          className,
        )}
      >
        <span className="text-base font-medium text-white/80">Aucun message sélectionné</span>
        <span className="max-w-sm text-xs">
          Choisissez un message dans la liste ou rédigez un nouvel e-mail.
        </span>
      </div>
    );
  }

  const direction = message.direction === 'OUTBOUND' ? 'Envoyé' : 'Reçu';

  return (
    <ScrollArea className={cn('h-full min-h-0', className)}>
      <div className="space-y-4 p-4 pr-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dark-border pb-4">
          <div className="min-w-0 space-y-2">
            <Badge
              variant="outline"
              className="border-dark-border text-[10px] font-normal text-dark-text-secondary"
            >
              {direction}
            </Badge>
            <h3 className="text-base font-semibold leading-snug text-white">
              {message.subject?.trim() ? message.subject : '(Sans objet)'}
            </h3>
            <div className="space-y-1 text-[11px] text-dark-text-secondary">
              <div>
                <span className="text-white/70">De</span> {message.fromAddress}
              </div>
              <div>
                <span className="text-white/70">À</span> {message.toAddress}
              </div>
              {message.cc?.length ? (
                <div>
                  <span className="text-white/70">CC</span> {message.cc.join(', ')}
                </div>
              ) : null}
              {message.bcc?.length ? (
                <div>
                  <span className="text-white/70">BCC</span> {message.bcc.join(', ')}
                </div>
              ) : null}
            </div>
          </div>
          <div className="shrink-0 text-right text-[11px] text-dark-text-secondary">
            {formatAppZoneDateTimeLabel(message.sentAt)}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-[10px] font-medium uppercase tracking-wide text-dark-text-secondary">
            Contenu (HTML)
          </div>
          <iframe
            title="Contenu de l’e-mail"
            className="min-h-[280px] w-full rounded-md border border-dark-border bg-white"
            sandbox="allow-popups allow-top-navigation-by-user-activation"
            srcDoc={srcDoc}
          />
        </div>

        {message.attachments?.length ? (
          <div className="space-y-2 border-t border-dark-border pt-4">
            <div className="text-xs font-semibold text-white">Pièces jointes</div>
            <div className="flex flex-wrap gap-2">
              {message.attachments.map((attachment) => (
                <a
                  key={attachment.id}
                  href={`${BASE_API_URL}${attachment.downloadUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-dark-border bg-dark-bg/60 px-3 py-1.5 text-xs text-blue-300 transition-colors hover:bg-dark-bg hover:text-blue-200"
                >
                  {attachment.originalFileName || `Pièce jointe #${attachment.id}`}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </ScrollArea>
  );
}
