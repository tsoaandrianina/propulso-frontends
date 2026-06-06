"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Button } from '@workspace/ui/components/button';
import { Tabs, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import { cn } from '@workspace/ui/lib/utils';
import { useEffect, useMemo, useState } from 'react';
import type { LeadEmailVisibility } from '@/features/leads/services';
import { useLeadEmailsQuery } from '@/hooks/api/query/use-lead-emails';
import { useMarkLeadEmailRead } from '@/hooks/api/mutation/use-mark-lead-email-read';
import { MailComposeForm, MailMessageDetail, MailThreadList } from './mail';
import { FaPen } from 'react-icons/fa';

export interface LeadMailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: number | null;
  leadName: string;
  leadEmail: string | null;
}

export function LeadMailDialog({
  open,
  onOpenChange,
  leadId,
  leadName,
  leadEmail,
}: LeadMailDialogProps) {
  const [visibility, setVisibility] = useState<LeadEmailVisibility>('all');
  const { data: messages, isLoading, refetch } = useLeadEmailsQuery(leadId, visibility);
  const markRead = useMarkLeadEmailRead(leadId);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [composeMode, setComposeMode] = useState(false);

  const sortedMessages = useMemo(() => {
    const list = messages ?? [];
    return [...list].sort((a, b) => {
      const ta = new Date(a.sentAt).getTime();
      const tb = new Date(b.sentAt).getTime();
      return tb - ta;
    });
  }, [messages]);

  const selectedMessage = useMemo(
    () => sortedMessages.find((m) => m.id === selectedId) ?? null,
    [sortedMessages, selectedId],
  );

  useEffect(() => {
    if (!open || !leadId) return;
    void refetch();
  }, [open, leadId, refetch]);

  useEffect(() => {
    if (!open) return;
    setComposeMode(false);
    setVisibility('all');
  }, [open]);

  useEffect(() => {
    if (!open || composeMode) return;
    setSelectedId((prev) => {
      if (sortedMessages.length === 0) return null;
      if (prev != null && sortedMessages.some((m) => m.id === prev)) return prev;
      return sortedMessages[0]?.id ?? null;
    });
  }, [open, sortedMessages, composeMode]);

  const handleSelectThread = (id: number) => {
    setComposeMode(false);
    setSelectedId(id);
    const msg = sortedMessages.find((m) => m.id === id);
    const isRead = msg ? (msg.read ?? msg.direction === 'OUTBOUND') : true;
    if (leadId && msg && !isRead) {
      markRead.mutate({ messageId: id, read: true });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex h-[min(88vh,920px)] max-h-[calc(100vh-2rem)] w-[min(96rem,calc(100vw-2rem))] max-w-none translate-x-[-50%] translate-y-[-50%] flex-col gap-0 overflow-hidden border-dark-border bg-dark-bg p-0 text-white sm:max-w-none',
          '[&>button]:text-dark-text-secondary [&>button]:hover:text-white',
        )}
      >
        <DialogHeader className="shrink-0 space-y-1 border-b border-dark-border px-5 py-4 text-left">
          <DialogTitle className="text-lg font-semibold text-white">
            Messages — {leadName}
          </DialogTitle>
          <DialogDescription className="text-xs text-dark-text-secondary">
            Consultez l&apos;historique et rédigez un nouvel e-mail pour ce lead.
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1">
          <aside className="flex min-h-0 w-full max-w-[min(100%,320px)] shrink-0 flex-col border-r border-dark-border">
            <div className="flex shrink-0 flex-col gap-2 border-b border-dark-border p-3">
              <Button
                type="button"
                size="sm"
                className="h-8 w-full gap-2 bg-linear-to-r from-blue-600 to-purple-600 text-xs text-white hover:from-blue-700 hover:to-purple-700"
                onClick={() => {
                  setComposeMode(true);
                }}
              >
                <FaPen className="h-3 w-3" />
                Nouveau message
              </Button>
              <Tabs
                value={visibility}
                onValueChange={(v) => setVisibility(v as LeadEmailVisibility)}
                className="w-full"
              >
                <TabsList className="grid h-9 w-full grid-cols-3 gap-0.5 rounded-lg border border-dark-border bg-dark-bg/60 p-1">
                  <TabsTrigger
                    value="all"
                    className="rounded-md px-2 py-1 text-xs text-dark-text-secondary data-[state=active]:bg-dark-card data-[state=active]:text-white data-[state=active]:shadow-none"
                  >
                    Tout
                  </TabsTrigger>
                  <TabsTrigger
                    value="unread"
                    className="rounded-md px-2 py-1 text-xs text-dark-text-secondary data-[state=active]:bg-dark-card data-[state=active]:text-white data-[state=active]:shadow-none"
                  >
                    Non lus
                  </TabsTrigger>
                  <TabsTrigger
                    value="read"
                    className="rounded-md px-2 py-1 text-xs text-dark-text-secondary data-[state=active]:bg-dark-card data-[state=active]:text-white data-[state=active]:shadow-none"
                  >
                    Lus
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="min-h-0 flex-1">
              <MailThreadList
                messages={sortedMessages}
                isLoading={isLoading}
                selectedId={composeMode ? null : selectedId}
                onSelect={handleSelectThread}
              />
            </div>
          </aside>

          <main className="min-h-0 min-w-0 flex-1 bg-dark-bg/40">
            {composeMode ? (
              <MailComposeForm
                leadId={leadId}
                leadEmail={leadEmail}
                onCancel={() => setComposeMode(false)}
                onSent={() => {
                  setComposeMode(false);
                  void refetch();
                }}
              />
            ) : (
              <MailMessageDetail message={selectedMessage} />
            )}
          </main>
        </div>
      </DialogContent>
    </Dialog>
  );
}
