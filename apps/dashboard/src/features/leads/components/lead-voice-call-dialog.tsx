'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Button } from '@workspace/ui/components/button';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { startLeadVoiceSession, getVoiceProviderConfig } from '@/features/leads/services';
import { VoiceProviderSetup } from './voice/voice-provider-setup';

export interface LeadVoiceCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId: number | null;
  customerName: string;
  phoneDisplay: string;
}

type Phase = 'checking' | 'setup' | 'preparing' | 'connecting' | 'ringing' | 'connected' | 'ended' | 'error';

function formatMmSs(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function phaseLabel(phase: Phase): string {
  switch (phase) {
    case 'checking':
      return 'V\u00e9rification de la configuration\u2026';
    case 'setup':
      return '';
    case 'preparing':
      return 'Pr\u00e9paration de l\u2019appel\u2026';
    case 'connecting':
      return 'Connexion\u2026';
    case 'ringing':
      return 'Sonnerie\u2026';
    case 'connected':
      return 'En communication';
    case 'ended':
      return 'Appel termin\u00e9';
    case 'error':
      return 'Erreur';
    default:
      return '';
  }
}

interface VoiceProvider {
  connect(token: string, sessionId: string): Promise<void>;
  mute(muted: boolean): void;
  isMuted(): boolean;
  disconnect(): void;
  destroy(): void;
  onRinging(cb: () => void): void;
  onConnected(cb: () => void): void;
  onDisconnected(cb: () => void): void;
  onError(cb: (message: string) => void): void;
}

async function createSignalWireProvider(): Promise<VoiceProvider> {
  const { SignalWire } = await import('@signalwire/js');

  let client: Awaited<ReturnType<typeof SignalWire>> | null = null;
  let roomSession: any = null;
  let muteState = false;

  const handlers: {
    ringing?: () => void;
    connected?: () => void;
    disconnected?: () => void;
    error?: (msg: string) => void;
  } = {};

  return {
    async connect(token, sessionId) {
      client = await SignalWire({ token });
      const call = await (client as any).voice.dialPhone({ params: { sessionId } });
      roomSession = call;
      call.on('ringing', () => handlers.ringing?.());
      call.on('active', () => handlers.connected?.());
      call.on('ended', () => handlers.disconnected?.());
      call.on('error', (err: any) => handlers.error?.(err?.message ?? 'SignalWire call error'));
    },
    mute(m) { muteState = m; roomSession?.setMute?.(m); },
    isMuted: () => muteState,
    disconnect() { roomSession?.hangup?.(); },
    destroy() { client?.disconnect?.(); },
    onRinging(cb) { handlers.ringing = cb; },
    onConnected(cb) { handlers.connected = cb; },
    onDisconnected(cb) { handlers.disconnected = cb; },
    onError(cb) { handlers.error = cb; },
  };
}

async function createTwilioProvider(): Promise<VoiceProvider> {
  const { Device } = await import('@twilio/voice-sdk');

  let device: InstanceType<typeof Device> | null = null;
  let call: import('@twilio/voice-sdk').Call | null = null;

  const handlers: {
    ringing?: () => void;
    connected?: () => void;
    disconnected?: () => void;
    error?: (msg: string) => void;
  } = {};

  return {
    async connect(token, sessionId) {
      device = new Device(token, { logLevel: 'error' });
      device.on('error', (err) => handlers.error?.(err.message ?? 'Twilio Device error'));
      await device.register();
      call = await device.connect({ params: { sessionId } });
      call.on('ringing', () => handlers.ringing?.());
      call.on('accept', () => handlers.connected?.());
      call.on('disconnect', () => handlers.disconnected?.());
      call.on('cancel', () => handlers.disconnected?.());
      call.on('reject', () => handlers.disconnected?.());
      call.on('error', (err) => handlers.error?.(err.message ?? 'Twilio call error'));
    },
    mute(m) { call?.mute(m); },
    isMuted: () => call?.isMuted() ?? false,
    disconnect() { call?.disconnect(); },
    destroy() { device?.destroy(); },
    onRinging(cb) { handlers.ringing = cb; },
    onConnected(cb) { handlers.connected = cb; },
    onDisconnected(cb) { handlers.disconnected = cb; },
    onError(cb) { handlers.error = cb; },
  };
}

async function createVoiceProvider(): Promise<VoiceProvider> {
  try {
    return await createSignalWireProvider();
  } catch {
    return await createTwilioProvider();
  }
}

export function LeadVoiceCallDialog({
  open,
  onOpenChange,
  leadId,
  customerName,
  phoneDisplay,
}: LeadVoiceCallDialogProps) {
  const queryClient = useQueryClient();
  const providerRef = useRef<VoiceProvider | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [phase, setPhase] = useState<Phase>('checking');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [maskedTo, setMaskedTo] = useState<string | null>(null);

  const invalidateHistory = useCallback(() => {
    if (leadId != null) {
      void queryClient.invalidateQueries({ queryKey: ['leads', leadId, 'voice-calls'] });
    }
  }, [queryClient, leadId]);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const teardown = useCallback(() => {
    clearTimer();
    try { providerRef.current?.disconnect(); } catch { /* noop */ }
    try { providerRef.current?.destroy(); } catch { /* noop */ }
    providerRef.current = null;
  }, []);

  const startCall = useCallback(async (cancelled: { current: boolean }) => {
    if (leadId == null) return;

    setPhase('preparing');
    setErrorMessage(null);
    setMuted(false);
    setElapsedSec(0);
    setMaskedTo(null);

    try {
      const session = await startLeadVoiceSession(leadId);
      if (cancelled.current) return;
      setMaskedTo(session.toNumberMasked);
      setPhase('connecting');

      const provider = await createVoiceProvider();
      if (cancelled.current) { provider.destroy(); return; }
      providerRef.current = provider;

      provider.onRinging(() => { if (!cancelled.current) setPhase('ringing'); });
      provider.onConnected(() => {
        if (cancelled.current) return;
        setPhase('connected');
        const start = Date.now();
        clearTimer();
        timerRef.current = setInterval(() => {
          setElapsedSec(Math.floor((Date.now() - start) / 1000));
        }, 1000);
      });
      provider.onDisconnected(() => {
        clearTimer();
        if (!cancelled.current) { setPhase('ended'); invalidateHistory(); }
      });
      provider.onError((msg) => {
        if (!cancelled.current) { setErrorMessage(msg); setPhase('error'); toast.error(msg); }
      });

      await provider.connect(session.accessToken, session.sessionId);
    } catch (err) {
      if (cancelled.current) return;
      let message = 'Impossible de d\u00e9marrer l\u2019appel.';
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { message?: string } | undefined;
        message = data?.message ?? err.message ?? message;
        if (err.response?.status === 503) {
          message = 'Appels non configur\u00e9s sur le serveur (v\u00e9rifiez la configuration vocale).';
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      setErrorMessage(message);
      setPhase('error');
      toast.error(message);
    }
  }, [leadId, invalidateHistory]);

  useEffect(() => {
    if (!open || leadId == null) return undefined;

    const cancelled = { current: false };
    setPhase('checking');
    setErrorMessage(null);

    getVoiceProviderConfig()
      .then((config) => {
        if (cancelled.current) return;
        const isConfigured =
          config.providerType === 'INTERNAL' ||
          (config.providerType === 'TWILIO' && !!config.twilioAccountSid) ||
          (config.providerType === 'SIGNALWIRE' && !!config.swProjectId);

        if (isConfigured) {
          void startCall(cancelled);
        } else {
          setPhase('setup');
        }
      })
      .catch(() => {
        if (!cancelled.current) {
          // If config check fails (403 etc.), try to call directly (internal config)
          void startCall(cancelled);
        }
      });

    return () => {
      cancelled.current = true;
      teardown();
    };
  }, [open, leadId, startCall, teardown]);

  const handleConfigured = () => {
    const cancelled = { current: false };
    void startCall(cancelled);
  };

  const requestClose = () => {
    teardown();
    invalidateHistory();
    onOpenChange(false);
  };

  const toggleMute = () => {
    const provider = providerRef.current;
    if (!provider || phase !== 'connected') return;
    provider.mute(!provider.isMuted());
    setMuted(provider.isMuted());
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => { if (!next) requestClose(); }}
    >
      <DialogContent
        className="border-dark-border bg-dark-bg text-white sm:max-w-md"
        onPointerDownOutside={(e) => {
          if (phase === 'connected' || phase === 'ringing' || phase === 'connecting') {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-white">
            {phase === 'setup' ? 'Configuration vocale' : 'Appel'}
          </DialogTitle>
          <DialogDescription className="text-dark-text-secondary">
            {phase === 'setup'
              ? 'Aucun fournisseur d\u2019appels configur\u00e9.'
              : `${customerName} \u00b7 ${maskedTo ?? phoneDisplay}`}
          </DialogDescription>
        </DialogHeader>

        {phase === 'setup' ? (
          <VoiceProviderSetup onConfigured={handleConfigured} onCancel={requestClose} />
        ) : (
          <>
            <div className="space-y-4 py-2">
              <div className="text-center">
                <div className="text-sm text-dark-text-secondary">{phaseLabel(phase)}</div>
                {phase === 'connected' && (
                  <div className="mt-2 font-mono text-2xl tabular-nums text-white">
                    {formatMmSs(elapsedSec)}
                  </div>
                )}
              </div>

              {errorMessage && (
                <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {errorMessage}
                </p>
              )}
            </div>

            <DialogFooter className="gap-2 sm:justify-center">
              {phase === 'connected' && (
                <>
                  <Button type="button" variant="outline" className="border-dark-border text-white hover:bg-dark-card" onClick={toggleMute}>
                    {muted ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
                    {muted ? 'R\u00e9activer le micro' : 'Couper le micro'}
                  </Button>
                  <Button type="button" variant="destructive" onClick={requestClose}>
                    <PhoneOff className="mr-2 h-4 w-4" /> Raccrocher
                  </Button>
                </>
              )}
              {(phase === 'checking' || phase === 'preparing' || phase === 'ringing' || phase === 'connecting') && (
                <Button type="button" variant="destructive" onClick={requestClose}>
                  <PhoneOff className="mr-2 h-4 w-4" /> Annuler
                </Button>
              )}
              {(phase === 'error' || phase === 'ended') && (
                <Button type="button" variant="secondary" onClick={requestClose}>
                  Fermer
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
