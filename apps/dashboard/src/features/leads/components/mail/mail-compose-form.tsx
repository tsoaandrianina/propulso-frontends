"use client";

import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Textarea } from '@workspace/ui/components/textarea';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { cn } from '@workspace/ui/lib/utils';
import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useSendLeadEmail } from '@/hooks/api/mutation/use-send-lead-email';

export interface MailComposeFormProps {
  leadId: number | null;
  leadEmail: string | null;
  /** Appelé après envoi réussi */
  onSent?: () => void;
  onCancel?: () => void;
  className?: string;
}

export function MailComposeForm({
  leadId,
  leadEmail,
  onSent,
  onCancel,
  className,
}: MailComposeFormProps) {
  const sendEmail = useSendLeadEmail(leadId);
  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);

  useEffect(() => {
    setToEmail(leadEmail?.trim() ?? '');
  }, [leadEmail]);

  const handleSend = async () => {
    if (!leadId) {
      toast.error('Lead introuvable.');
      return;
    }
    if (!toEmail.trim()) {
      toast.error("Veuillez saisir l'adresse de destination.");
      return;
    }
    if (!subject.trim()) {
      toast.error('Veuillez saisir un objet.');
      return;
    }
    if (!body.trim()) {
      toast.error('Veuillez saisir un message.');
      return;
    }
    try {
      await sendEmail.mutateAsync({
        toEmail: toEmail.trim(),
        subject,
        body,
        cc: cc ? cc.split(',').map((value) => value.trim()).filter(Boolean) : undefined,
        bcc: bcc ? bcc.split(',').map((value) => value.trim()).filter(Boolean) : undefined,
        attachments,
      });
      setSubject('');
      setBody('');
      setCc('');
      setBcc('');
      setAttachments([]);
      toast.success('E-mail envoyé.');
      onSent?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur lors de l'envoi.";
      toast.error(message);
    }
  };

  return (
    <ScrollArea className={cn('h-full min-h-0', className)}>
      <div className="space-y-4 p-4 pr-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-border pb-3">
          <h3 className="text-sm font-semibold text-white">Nouveau message</h3>
          {onCancel ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-dark-text-secondary hover:text-white"
              onClick={onCancel}
            >
              Retour à la liste
            </Button>
          ) : null}
        </div>

        <div className="grid gap-3">
          <Field label="À">
            <Input
              value={toEmail}
              onChange={(event) => setToEmail(event.target.value)}
              placeholder="client@exemple.com"
              className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            />
          </Field>
          <Field label="Objet">
            <Input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Objet du message"
              className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="CC">
              <Input
                value={cc}
                onChange={(event) => setCc(event.target.value)}
                placeholder="cc1@exemple.com, cc2@…"
                className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
              />
            </Field>
            <Field label="BCC">
              <Input
                value={bcc}
                onChange={(event) => setBcc(event.target.value)}
                placeholder="bcc1@exemple.com…"
                className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
              />
            </Field>
          </div>
          <Field label="Message">
            <Textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Votre message…"
              className="min-h-[180px] border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            />
          </Field>
          <Field label="Pièces jointes">
            <Input
              type="file"
              multiple
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                setAttachments((prev) => [...prev, ...files]);
                event.target.value = '';
              }}
              className="h-9 border-dark-border bg-dark-bg text-white file:mr-3 file:rounded file:border-0 file:bg-dark-border file:px-3 file:py-1 file:text-xs file:text-white"
            />
            {attachments.length ? (
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-dark-text-secondary">
                {attachments.map((file, index) => (
                  <button
                    key={`${file.name}-${index}`}
                    type="button"
                    className="rounded border border-dark-border bg-dark-bg/60 px-2 py-1 hover:bg-dark-bg"
                    onClick={() => {
                      setAttachments((prev) => prev.filter((_, idx) => idx !== index));
                    }}
                  >
                    {file.name}
                  </button>
                ))}
              </div>
            ) : null}
          </Field>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            onClick={handleSend}
            disabled={sendEmail.isPending || !leadId}
            size="sm"
            className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
          >
            {sendEmail.isPending ? 'Envoi…' : 'Envoyer'}
          </Button>
        </div>
      </div>
    </ScrollArea>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] text-dark-text-secondary">{label}</div>
      {children}
    </div>
  );
}
