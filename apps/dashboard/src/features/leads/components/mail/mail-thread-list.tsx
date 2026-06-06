"use client";

import { cn } from '@workspace/ui/lib/utils';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import type { LeadEmailMessageResponse } from '@/features/leads/services';
import { formatAppZoneDateTimeLabel } from '@/lib/date-time';
import { Badge } from '@workspace/ui/components/badge';

function directionLabel(direction: LeadEmailMessageResponse['direction']) {
  return direction === 'OUTBOUND' ? 'Envoyé' : 'Reçu';
}

function previewText(body: string, max = 90) {
  const line = body.replace(/\s+/g, ' ').trim();
  if (line.length <= max) return line;
  return `${line.slice(0, max)}…`;
}

function isMessageRead(message: LeadEmailMessageResponse) {
  return message.read ?? message.direction === 'OUTBOUND';
}

export interface MailThreadListProps {
  messages: LeadEmailMessageResponse[];
  isLoading: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
  className?: string;
}

export function MailThreadList({
  messages,
  isLoading,
  selectedId,
  onSelect,
  className,
}: MailThreadListProps) {
  return (
    <ScrollArea className={cn('h-full min-h-0', className)}>
      <div className="flex flex-col gap-0.5 p-2">
        {isLoading ? (
          <div className="px-3 py-8 text-center text-xs text-dark-text-secondary">
            Chargement des e-mails…
          </div>
        ) : messages.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-dark-text-secondary">
            Aucun e-mail pour ce lead.
          </div>
        ) : (
          messages.map((message) => {
            const active = message.id === selectedId;
            const read = isMessageRead(message);
            return (
              <button
                key={message.id}
                type="button"
                onClick={() => onSelect(message.id)}
                className={cn(
                  'flex w-full flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition-colors',
                  active
                    ? 'border-blue-500/50 bg-blue-500/10'
                    : 'border-transparent bg-dark-bg/30 hover:bg-dark-bg/60 hover:border-dark-border',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    {!read ? (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-sky-400"
                        title="Non lu"
                        aria-hidden
                      />
                    ) : null}
                    <Badge
                      variant="outline"
                      className={cn(
                        'h-5 shrink-0 border-dark-border px-1.5 text-[10px] font-normal',
                        message.direction === 'OUTBOUND'
                          ? 'text-amber-200/90'
                          : 'text-emerald-200/90',
                      )}
                    >
                      {directionLabel(message.direction)}
                    </Badge>
                  </div>
                  <span className="shrink-0 text-[10px] text-dark-text-secondary">
                    {formatAppZoneDateTimeLabel(message.sentAt)}
                  </span>
                </div>
                <div
                  className={cn(
                    'line-clamp-1 text-xs text-white',
                    read ? 'font-medium opacity-90' : 'font-semibold',
                  )}
                >
                  {message.subject?.trim() ? message.subject : '(Sans objet)'}
                </div>
                <div
                  className={cn(
                    'line-clamp-2 text-[11px] leading-snug',
                    read ? 'text-dark-text-secondary' : 'text-white/80',
                  )}
                >
                  {previewText(message.bodyText || '')}
                </div>
              </button>
            );
          })
        )}
      </div>
    </ScrollArea>
  );
}
