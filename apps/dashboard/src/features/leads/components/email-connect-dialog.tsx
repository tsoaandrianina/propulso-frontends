"use client";

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogOverlay, DialogPortal } from '@workspace/ui/components/dialog';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Checkbox } from '@workspace/ui/components/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/components/alert-dialog';
import { cn } from '@workspace/ui/lib/utils';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { z } from 'zod';
import { useConnectMailboxIntegration } from '@/hooks/api/mutation/use-connect-mailbox-integration';
import { detectEmailProvider } from '@/features/leads/services';
import { BASE_API_URL } from '@/constants';
import api from '@/lib/axios';

function mailboxConnectErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const o = data as Record<string, unknown>;
      for (const key of ['message', 'detail', 'title'] as const) {
        const v = o[key];
        if (typeof v === 'string' && v.trim()) return v;
      }
    }
  }
  if (error instanceof Error) return error.message;
  return 'La connexion a échoué. Vérifiez vos identifiants et paramètres IMAP/SMTP.';
}

type EmailProviderId = 'google' | 'outlook' | 'exchange' | 'other' | 'unknown';

interface EmailConnectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Après une connexion boîte réussie (IMAP / « autre », pas le flux OAuth Google popup). */
  onManualConnectSuccess?: () => void;
}

type StepKey = 'unlinked' | 'email' | 'detect' | 'providers' | 'provider-details' | 'manual';

const providerLabels: Record<Exclude<EmailProviderId, 'unknown'>, string> = {
  google: 'Google Workspace',
  outlook: 'Microsoft Outlook 365',
  exchange: 'Microsoft Exchange',
  other: 'Autre fournisseur de messagerie',
};

const providerDescriptions: Record<'google' | 'outlook' | 'exchange', { title: string; body: string }> = {
  google: {
    title: 'Intégration Google Workspace',
    body:
      "Lorsque vous intégrez votre compte Google à la plateforme HubSpot, vous pouvez connecter plusieurs services Google à votre compte HubSpot. Ce faisant, HubSpot pourra accéder aux données et aux informations de votre compte Google. Ces services et types de données sont décrits ci-dessous :\n\n" +
      "Gmail : vous pouvez envoyer et recevoir des messages Gmail, planifier des envois d'e-mails et modifier des brouillons d'e-mails dans l'application HubSpot. Vous pourrez également vous connecter et suivre les e-mails envoyés dans l'application. HubSpot aura accès à vos données Gmail, telles que les en-têtes d'e-mails, les lignes d'objet et les corps d'e-mails.\n" +
      "Nous n'utiliserons vos données Google que pour alimenter différentes parties de notre produit qui se connectent aux outils Google Workspace que vous utilisez tous les jours. Ce sont vos données. Nous voulons simplement vous aider à mieux vous développer.\n\n" +
      "Vous pouvez supprimer l'intégration dans l'application HubSpot en accédant à Paramètres > Intégrations > Intégrations d'e-mails et en cliquant sur « Désactiver ». Vous pouvez également révoquer l'accès de HubSpot depuis votre compte Google en suivant les instructions indiquées ici.\n\n" +
      "Pour plus d'informations sur l'intégration de Google et les types de données auxquels nous pouvons accéder, veuillez consulter notre politique de confidentialité.",
  },
  outlook: {
    title: 'Intégration Outlook 365',
    body:
      "Lorsque vous intégrez votre compte Outlook à la plateforme HubSpot, vous pouvez connecter plusieurs services Microsoft à votre compte HubSpot. Ce faisant, HubSpot pourra accéder aux données et aux informations de votre compte Outlook. Ces services et types de données sont décrits ci-dessous :\n\n" +
      "Outlook : vous pouvez envoyer et recevoir des messages Outlook, planifier des envois d'e-mails et modifier des brouillons d'e-mails dans l'application HubSpot. Vous pourrez également vous connecter et suivre les e-mails envoyés dans l'application. HubSpot aura accès à vos données Outlook, telles que les en-têtes d'e-mails, les lignes d'objet et les corps d'e-mails.\n" +
      "Nous n'utiliserons vos données Microsoft que pour alimenter différentes parties de notre produit qui se connectent aux outils Microsoft que vous utilisez tous les jours. Ce sont vos données. Nous voulons simplement vous aider à mieux vous développer.\n\n" +
      "Vous pouvez supprimer l'intégration dans l'application HubSpot en accédant à Paramètres > Intégrations > Intégrations d'e-mails et en cliquant sur « Désactiver ». Vous pouvez également révoquer l'accès de HubSpot depuis votre compte Microsoft en suivant les instructions indiquées ici.\n\n" +
      "Pour plus d'informations sur l'intégration de Microsoft et les types de données auxquels nous pouvons accéder, veuillez consulter notre politique de confidentialité.",
  },
  exchange: {
    title: 'Intégration Microsoft Exchange',
    body:
      "Lorsque vous intégrez votre compte Exchange à la plateforme HubSpot, vous pouvez connecter plusieurs services Microsoft à votre compte HubSpot. Ce faisant, HubSpot pourra accéder aux données et aux informations de votre compte Exchange. Ces services et types de données sont décrits ci-dessous :\n\n" +
      "Exchange : vous pouvez envoyer et recevoir des messages Exchange, planifier des envois d'e-mails et modifier des brouillons d'e-mails dans l'application HubSpot. Vous pourrez également vous connecter et suivre les e-mails envoyés dans l'application. HubSpot aura accès à vos données Exchange, telles que les en-têtes d'e-mails, les lignes d'objet et les corps d'e-mails.\n" +
      "Nous n'utiliserons vos données Microsoft que pour alimenter différentes parties de notre produit qui se connectent aux outils Microsoft que vous utilisez tous les jours. Ce sont vos données. Nous voulons simplement vous aider à mieux vous développer.\n\n" +
      "Vous pouvez supprimer l'intégration dans l'application HubSpot en accédant à Paramètres > Intégrations > Intégrations d'e-mails et en cliquant sur « Désactiver ». Vous pouvez également révoquer l'accès de HubSpot depuis votre compte Microsoft en suivant les instructions indiquées ici.\n\n" +
      "Pour plus d'informations sur l'intégration de Microsoft et les types de données auxquels nous pouvons accéder, veuillez consulter notre politique de confidentialité.",
  },
};

const detectProvider = (value: string): EmailProviderId => {
  const email = value.trim().toLowerCase();
  const domain = email.split('@')[1] ?? '';
  if (!domain) return 'unknown';
  if (['gmail.com', 'googlemail.com'].includes(domain)) return 'google';
  if (['outlook.com', 'hotmail.com', 'live.com', 'msn.com'].includes(domain)) return 'outlook';
  if (domain.includes('onmicrosoft.com') || domain.includes('office365.com')) return 'outlook';
  if (domain.includes('exchange')) return 'exchange';
  return 'unknown';
};

const normalizeProvider = (provider: EmailProviderId): Exclude<EmailProviderId, 'unknown'> =>
  provider === 'unknown' ? 'other' : provider;

const connectFormSchema = z.object({
  email: z
    .string()
    .min(1, 'Veuillez saisir une adresse e-mail.')
    .refine((v) => /\S+@\S+\.\S+/.test(v), { message: 'Adresse e-mail invalide.' }),
  password: z.string(),
  advancedOptions: z.boolean(),
  imapHost: z.string(),
  imapPort: z.string(),
  smtpHost: z.string(),
  smtpPort: z.string(),
  useTls: z.boolean(),
});

type ConnectFormValues = z.infer<typeof connectFormSchema>;

const manualConnectionSchema = connectFormSchema.extend({
  password: z.string().min(1, 'Veuillez saisir le mot de passe de votre boîte.'),
});

const defaultFormValues: ConnectFormValues = {
  email: '',
  password: '',
  advancedOptions: false,
  imapHost: '',
  imapPort: '',
  smtpHost: '',
  smtpPort: '',
  useTls: true,
};

/** Popup réservé au flux OAuth Google : callback API → postMessage vers `window.opener`. Les autres fournisseurs ouvrent la configuration dans l’onglet courant. */
function openOAuthPopup(url: string, windowName: string): Window | null {
  const w = 520;
  const h = 720;
  const left = Math.round(Math.max(0, window.screenX + (window.outerWidth - w) / 2));
  const top = Math.round(Math.max(0, window.screenY + (window.outerHeight - h) / 2));
  const features = [
    `width=${w}`,
    `height=${h}`,
    `left=${left}`,
    `top=${top}`,
    'scrollbars=yes',
    'resizable=yes',
    'status=no',
    'toolbar=no',
    'menubar=no',
  ].join(',');
  return window.open(url, windowName, features);
}

export function EmailConnectDialog({
  open,
  onOpenChange,
  onManualConnectSuccess,
}: EmailConnectDialogProps) {
  const [step, setStep] = useState<StepKey>('unlinked');
  const [selectedProvider, setSelectedProvider] =
    useState<Exclude<EmailProviderId, 'unknown'>>('google');
  const connectMailbox = useConnectMailboxIntegration();
  const [connectResult, setConnectResult] = useState<{
    open: boolean;
    variant: 'success' | 'error' | null;
    message: string;
  }>({ open: false, variant: null, message: '' });

  const form = useForm<ConnectFormValues>({
    resolver: zodResolver(connectFormSchema),
    defaultValues: defaultFormValues,
    mode: 'onSubmit',
  });

  const { watch, reset, setValue, setError, control, register, formState, handleSubmit, getValues, trigger } =
    form;
  const emailWatched = watch('email');
  const advancedOptions = watch('advancedOptions');
  const detectedProvider = useMemo(() => detectProvider(emailWatched ?? ''), [emailWatched]);
  const detectedIsKnown = detectedProvider !== 'unknown';
  const { errors } = formState;

  useEffect(() => {
    if (!open) return;
    reset(defaultFormValues);
    setStep('unlinked');
    setSelectedProvider('google');
  }, [open, reset]);

  const applyManualDefaults = (provider: Exclude<EmailProviderId, 'unknown'>) => {
    setValue('advancedOptions', true);
    if (provider === 'outlook' || provider === 'exchange') {
      setValue('imapHost', 'imap.office365.com');
      setValue('imapPort', '993');
      setValue('smtpHost', 'smtp.office365.com');
      setValue('smtpPort', '587');
      setValue('useTls', true);
      return;
    }
    setValue('imapHost', '');
    setValue('imapPort', '');
    setValue('smtpHost', '');
    setValue('smtpPort', '');
    setValue('useTls', true);
  };

  const openGoogleOAuth = async () => {
    try {
      const { data } = await api.get<{ startToken: string }>('/email-oauth/google/start-token');
      const token = data?.startToken;
      if (!token) {
        toast.error('Réponse OAuth invalide.');
        return;
      }
      const url = `${BASE_API_URL}/api/email-oauth/google/start?startToken=${encodeURIComponent(token)}`;
      const popup = openOAuthPopup(url, 'propulsoGoogleMailboxOAuth');
      if (!popup) {
        toast.error('Autorisez les pop-up dans le navigateur pour connecter Gmail.');
        return;
      }
      popup.focus();
    } catch {
      toast.error('Impossible de démarrer la connexion Google. Vérifiez que vous êtes connecté.');
    }
  };

  const handleProviderAccept = async (provider: Exclude<EmailProviderId, 'unknown'>) => {
    const emailTrimmed = getValues('email').trim();
    if (!emailTrimmed) {
      toast.error("Veuillez saisir une adresse e-mail.");
      return;
    }
    if (provider === 'google' || provider === 'outlook' || provider === 'exchange') {
      if (provider === 'google') {
        void openGoogleOAuth();
        onOpenChange(false);
        return;
      }
      setSelectedProvider(provider);
      applyManualDefaults(provider);
      setStep('manual');
      return;
    }
    try {
      await connectMailbox.mutateAsync({ email: emailTrimmed, provider });
      onOpenChange(false);
      setConnectResult({
        open: true,
        variant: 'success',
        message:
          'Votre boîte est connectée et la messagerie est prête. Vous pouvez consulter vos e-mails dans le CRM.',
      });
    } catch (error) {
      setConnectResult({
        open: true,
        variant: 'error',
        message: mailboxConnectErrorMessage(error),
      });
    }
  };

  const onManualSubmit = handleSubmit(async (values) => {
    const parsed = manualConnectionSchema.safeParse(values);
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors;
      if (fe.email?.[0]) setError('email', { message: fe.email[0] });
      if (fe.password?.[0]) setError('password', { message: fe.password[0] });
      toast.error(fe.password?.[0] ?? fe.email?.[0] ?? 'Veuillez corriger le formulaire.');
      return;
    }
    const data = parsed.data;
    try {
      await connectMailbox.mutateAsync({
        email: data.email.trim(),
        provider: selectedProvider ?? 'other',
        imapHost: data.imapHost.trim() || undefined,
        imapPort: data.imapPort ? Number(data.imapPort) : undefined,
        smtpHost: data.smtpHost.trim() || undefined,
        smtpPort: data.smtpPort ? Number(data.smtpPort) : undefined,
        imapUsername: data.imapHost.trim() ? (data.email.trim() || undefined) : undefined,
        smtpUsername: data.smtpHost.trim() ? (data.email.trim() || undefined) : undefined,
        password: data.password.trim(),
        useTls: data.useTls,
      });
      onOpenChange(false);
      setConnectResult({
        open: true,
        variant: 'success',
        message:
          'La connexion a été vérifiée et enregistrée. Votre boîte est prête à l’emploi.',
      });
    } catch (error) {
      setConnectResult({
        open: true,
        variant: 'error',
        message: mailboxConnectErrorMessage(error),
      });
    }
  });

  const [detectLoading, setDetectLoading] = useState(false);

  const goToDetectStep = async () => {
    const ok = await trigger('email');
    if (!ok) {
      const msg = form.getFieldState('email').error?.message;
      toast.error(msg ?? 'Adresse e-mail invalide.');
      return;
    }
    const email = getValues('email').trim().toLowerCase();
    const domain = email.split('@')[1] ?? '';
    if (!domain) {
      toast.error('Adresse e-mail invalide.');
      return;
    }
    setDetectLoading(true);
    try {
      const result = await detectEmailProvider(domain);
      const provider = (result.provider ?? 'other') as EmailProviderId;
      setSelectedProvider(normalizeProvider(provider));
    } catch {
      // Fallback to local detection if API fails
      setSelectedProvider(normalizeProvider(detectProvider(email)));
    } finally {
      setDetectLoading(false);
    }
    setStep('detect');
  };

  /** Returns JSX only (do not use as <Fn /> — inner components remount every parent render and steal focus). */
  const renderProviderList = () => (
    <div className="grid gap-3">
      {(['google', 'outlook', 'exchange', 'other'] as const).map((provider) => (
        <button
          key={provider}
          type="button"
          className="flex items-center justify-between rounded-lg border border-dark-border bg-dark-bg/40 px-4 py-3 text-left text-sm text-white transition-colors hover:bg-dark-bg"
          onClick={() => {
            if (provider === 'other') {
              applyManualDefaults(provider);
              setStep('manual');
              return;
            }
            if (provider === 'google') {
              setSelectedProvider(provider);
              setStep('provider-details');
              return;
            }
            setSelectedProvider(provider);
            applyManualDefaults(provider);
            setStep('manual');
          }}
        >
          <div>
            <div className="font-semibold">{providerLabels[provider]}</div>
            <div className="text-xs text-dark-text-secondary">
              {provider === 'other'
                ? "Saisissez vos paramètres IMAP/SMTP manuellement."
                : "Connexion rapide avec authentification sécurisée."}
            </div>
          </div>
          <span className="text-xs text-dark-text-secondary">Choisir</span>
        </button>
      ))}
    </div>
  );

  const renderProviderDetails = () => {
    const content = providerDescriptions[selectedProvider === 'other' ? 'google' : selectedProvider];
    return (
      <div className="space-y-4 text-sm text-dark-text-secondary">
        <div className="space-y-1">
          <div className="text-base font-semibold text-white">{content.title}</div>
          <div className="text-xs text-dark-text-secondary">{providerLabels[selectedProvider]}</div>
        </div>
        <div className="whitespace-pre-line leading-5">{content.body}</div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
            onClick={() => setStep('providers')}
          >
            Retour
          </Button>
          <Button
            type="button"
            className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
            onClick={() => handleProviderAccept(selectedProvider)}
          >
            Accepter et continuer
          </Button>
        </div>
      </div>
    );
  };

  const renderManualConfig = () => (
    <form className="space-y-4 text-sm text-dark-text-secondary" onSubmit={onManualSubmit} noValidate>
      <div className="text-base font-semibold text-white">Paramétrage manuel</div>
      <div className="space-y-3">
        <div className="space-y-2">
          <div>Adresse e-mail</div>
          <Input
            {...register('email')}
            placeholder="prenom.nom@entreprise.com"
            className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            aria-invalid={errors.email ? true : undefined}
          />
          {errors.email ? <p className="text-xs text-red-400">{errors.email.message}</p> : null}
        </div>
        <div className="space-y-2">
          <div>Mot de passe</div>
          <Input
            type="password"
            {...register('password')}
            placeholder="••••••••"
            className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            aria-invalid={errors.password ? true : undefined}
          />
          {errors.password ? <p className="text-xs text-red-400">{errors.password.message}</p> : null}
        </div>
        <Controller
          name="advancedOptions"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-2 text-xs text-white">
              <Checkbox
                checked={field.value}
                onCheckedChange={(value) => field.onChange(value === true)}
                className="border-dark-border bg-dark-bg/40"
              />
              <span>Afficher les options avancées</span>
            </label>
          )}
        />
        {advancedOptions ? (
          <div className="grid gap-3 rounded-lg border border-dark-border bg-dark-bg/40 p-3 text-xs">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <div>Serveur IMAP</div>
                <Input
                  {...register('imapHost')}
                  placeholder="imap.votredomaine.com"
                  className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                />
              </div>
              <div className="space-y-2">
                <div>Port IMAP</div>
                <Input
                  {...register('imapPort')}
                  placeholder="993"
                  className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                />
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <div>Serveur SMTP</div>
                <Input
                  {...register('smtpHost')}
                  placeholder="smtp.votredomaine.com"
                  className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                />
              </div>
              <div className="space-y-2">
                <div>Port SMTP</div>
                <Input
                  {...register('smtpPort')}
                  placeholder="587"
                  className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
                />
              </div>
            </div>
            <Controller
              name="useTls"
              control={control}
              render={({ field }) => (
                <label className="flex items-center gap-2 text-xs text-white">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(value === true)}
                    className="border-dark-border bg-dark-bg/40"
                  />
                  <span>Utiliser SSL/TLS</span>
                </label>
              )}
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
          onClick={() => setStep('providers')}
        >
          Retour
        </Button>
        <Button
          type="submit"
          disabled={connectMailbox.isPending}
          className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-60"
        >
          {connectMailbox.isPending ? 'Connexion…' : 'Connecter la boîte'}
        </Button>
      </div>
    </form>
  );

  const renderStepContent = () => {
    if (step === 'unlinked') {
      return (
        <div className="space-y-4 text-sm text-dark-text-secondary">
          <div className="text-base font-semibold text-white">Boîte de réception non connectée</div>
          <div>
            Vous n&apos;avez pas encore lié de boîte de réception. Connectez-en une pour envoyer et
            recevoir vos e-mails directement dans le CRM.
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
              onClick={() => setStep('email')}
            >
              Connecter une boîte de réception
            </Button>
          </div>
        </div>
      );
    }

    if (step === 'email') {
      const emailValid = !errors.email && (emailWatched?.trim().length ?? 0) > 0 && /\S+@\S+\.\S+/.test(emailWatched);
      return (
        <div className="space-y-4 text-sm text-dark-text-secondary">
          <div className="text-base font-semibold text-white">Adresse e-mail</div>
          <div>Saisissez l&apos;adresse e-mail à connecter.</div>
          <Input
            {...register('email')}
            placeholder="prenom.nom@entreprise.com"
            className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            aria-invalid={errors.email ? true : undefined}
          />
          {errors.email ? <p className="text-xs text-red-400">{errors.email.message}</p> : null}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
              onClick={() => setStep('unlinked')}
            >
              Retour
            </Button>
            <Button
              type="button"
              className={cn(
                'bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700',
                !emailValid && 'opacity-60',
              )}
              disabled={!emailValid || detectLoading}
              onClick={() => void goToDetectStep()}
            >
              {detectLoading ? 'Détection…' : 'Suivant'}
            </Button>
          </div>
        </div>
      );
    }

    if (step === 'detect') {
      const isKnownProvider = selectedProvider !== 'other';
      if (!isKnownProvider) {
        return (
          <div className="space-y-4 text-sm text-dark-text-secondary">
            <div className="text-base font-semibold text-white">Fournisseur inconnu</div>
            <div>Nous ne pouvons pas identifier votre fournisseur de messagerie.</div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
                onClick={() => setStep('email')}
              >
                Retour
              </Button>
              <Button
                type="button"
                className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                onClick={() => setStep('providers')}
              >
                Choisir un fournisseur
              </Button>
            </div>
          </div>
        );
      }

      const providerLabel = selectedProvider === 'google' ? 'Google' : 'Microsoft';
      const connectLabel = selectedProvider === 'google' ? 'Google Workspace' : 'Outlook 365';
      return (
        <div className="space-y-4 text-sm text-dark-text-secondary">
          <div className="text-base font-semibold text-white">
            Votre e-mail est hébergé par {providerLabel}.
          </div>
          <div>
            Nous vous recommandons de vous connecter à {connectLabel}.
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
              onClick={() => setStep('email')}
            >
              Retour
            </Button>
            <Button
              type="button"
              className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
              onClick={() => handleProviderAccept(selectedProvider)}
            >
              Connecter à {connectLabel}
            </Button>
          </div>
          <button
            type="button"
            className="text-xs font-medium text-blue-300 transition-colors hover:text-blue-200"
            onClick={() => setStep('providers')}
          >
            Choisir un autre fournisseur
          </button>
        </div>
      );
    }

    if (step === 'providers') {
      return (
        <div className="space-y-4 text-sm text-dark-text-secondary">
          <div className="text-base font-semibold text-white">Choisir un fournisseur</div>
          {renderProviderList()}
        </div>
      );
    }

    if (step === 'provider-details') {
      return renderProviderDetails();
    }

    if (step === 'manual') {
      return renderManualConfig();
    }

    return null;
  };

  const closeConnectResult = (nextOpen: boolean) => {
    if (nextOpen) return;
    setConnectResult((prev) => {
      const wasSuccess = prev.variant === 'success';
      if (wasSuccess) {
        Promise.resolve().then(() => onManualConnectSuccess?.());
      }
      return { open: false, variant: null, message: '' };
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogPortal>
          <DialogOverlay className="bg-black/40" />
          <DialogPrimitive.Content
            className="fixed left-1/2 top-1/2 z-50 w-[760px] max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-dark-border bg-dark-card text-white shadow-xl"
          >
            <DialogPrimitive.Title className="sr-only">Connexion e-mail</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Connectez une boîte de réception à votre CRM.
            </DialogPrimitive.Description>
            <div className="flex items-center justify-between border-b border-dark-border px-5 py-3">
              <div className="text-sm font-semibold text-white">Connexion e-mail</div>
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="rounded p-1 text-dark-text-secondary transition-colors hover:text-white"
                  aria-label="Fermer"
                >
                  X
                </button>
              </DialogPrimitive.Close>
            </div>
            <div className="max-h-[75vh] overflow-y-auto px-5 py-4">
              {renderStepContent()}
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      <AlertDialog open={connectResult.open} onOpenChange={closeConnectResult}>
        <AlertDialogContent className="border-dark-border bg-dark-card text-white sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              {connectResult.variant === 'success' ? 'Connexion réussie' : 'Connexion impossible'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-dark-text-secondary">
              {connectResult.message}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 sm:ml-0">
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
