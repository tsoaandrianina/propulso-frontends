'use client';

import { useState } from 'react';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { FaCube } from 'react-icons/fa';
import { toast } from 'sonner';
import {
  saveVoiceProviderConfig,
  type SaveVoiceProviderConfigRequest,
  type VoiceProviderType,
} from '@/features/leads/services';

interface VoiceProviderSetupProps {
  onConfigured: () => void;
  onCancel: () => void;
}

type Step = 'choose' | 'credentials';

const providers: {
  id: VoiceProviderType;
  label: string;
  logo: React.ReactNode;
}[] = [
  {
    id: 'INTERNAL',
    label: 'Interne',
    logo: (
      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-purple-600">
        <FaCube className="text-2xl text-white" />
      </div>
    ),
  },
  {
    id: 'TWILIO',
    label: 'Twilio',
    logo: <img src="/twilio.png" alt="Twilio" className="h-16 w-16 rounded-xl object-contain" />,
  },
  {
    id: 'SIGNALWIRE',
    label: 'SignalWire',
    logo: <img src="/signalwire.png" alt="SignalWire" className="h-16 w-16 rounded-xl object-contain" />,
  },
];

export function VoiceProviderSetup({ onConfigured, onCancel }: VoiceProviderSetupProps) {
  const [step, setStep] = useState<Step>('choose');
  const [saving, setSaving] = useState(false);
  const [providerType, setProviderType] = useState<VoiceProviderType>('INTERNAL');

  const [callerIdNumber, setCallerIdNumber] = useState('');

  // Twilio
  const [twilioAccountSid, setTwilioAccountSid] = useState('');
  const [twilioApiKeySid, setTwilioApiKeySid] = useState('');
  const [twilioApiKeySecret, setTwilioApiKeySecret] = useState('');
  const [twilioTwimlAppSid, setTwilioTwimlAppSid] = useState('');
  const [twilioAuthToken, setTwilioAuthToken] = useState('');

  // SignalWire
  const [swProjectId, setSwProjectId] = useState('');
  const [swApiKey, setSwApiKey] = useState('');
  const [swApiSecret, setSwApiSecret] = useState('');
  const [swSpaceUrl, setSwSpaceUrl] = useState('');

  const handleChoose = (type: VoiceProviderType) => {
    setProviderType(type);
    if (type === 'INTERNAL') {
      void doSave(type);
    } else {
      setStep('credentials');
    }
  };

  const doSave = async (type?: VoiceProviderType) => {
    setSaving(true);
    try {
      const payload: SaveVoiceProviderConfigRequest = {
        providerType: type ?? providerType,
        callerIdNumber: callerIdNumber || null,
        twilioAccountSid: twilioAccountSid || null,
        twilioApiKeySid: twilioApiKeySid || null,
        twilioApiKeySecret: twilioApiKeySecret || null,
        twilioTwimlAppSid: twilioTwimlAppSid || null,
        twilioAuthToken: twilioAuthToken || null,
        swProjectId: swProjectId || null,
        swApiKey: swApiKey || null,
        swApiSecret: swApiSecret || null,
        swSpaceUrl: swSpaceUrl || null,
      };
      await saveVoiceProviderConfig(payload);
      toast.success('Configuration vocale enregistr\u00e9e');
      onConfigured();
    } catch {
      toast.error('Erreur lors de l\u2019enregistrement');
    } finally {
      setSaving(false);
    }
  };

  if (step === 'choose') {
    return (
      <div className="space-y-5">
        <div className="text-sm text-dark-text-secondary">
          Choisissez votre fournisseur d'appels.
        </div>

        <div className="grid grid-cols-3 gap-4">
          {providers.map((p) => (
            <button
              key={p.id}
              type="button"
              className="flex flex-col items-center gap-3 rounded-xl border border-dark-border bg-dark-bg/40 px-4 py-5 transition-colors hover:border-blue-500 hover:bg-dark-bg"
              onClick={() => handleChoose(p.id)}
              disabled={saving}
            >
              {p.logo}
              <span className="text-sm font-medium text-white">{p.label}</span>
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-sm text-dark-text-secondary">
      <div className="text-base font-semibold text-white">
        Configuration {providerType === 'TWILIO' ? 'Twilio' : 'SignalWire'}
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <div>Caller ID (E.164)</div>
          <Input
            className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary"
            placeholder="+33100000000"
            value={callerIdNumber}
            onChange={(e) => setCallerIdNumber(e.target.value)}
          />
        </div>

        {providerType === 'TWILIO' && (
          <>
            <div className="space-y-1">
              <div>Account SID</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" placeholder="AC..." value={twilioAccountSid} onChange={(e) => setTwilioAccountSid(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>API Key SID</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" placeholder="SK..." value={twilioApiKeySid} onChange={(e) => setTwilioApiKeySid(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>API Key Secret</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" type="password" value={twilioApiKeySecret} onChange={(e) => setTwilioApiKeySecret(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>TwiML App SID</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" placeholder="AP..." value={twilioTwimlAppSid} onChange={(e) => setTwilioTwimlAppSid(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>Auth Token</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" type="password" value={twilioAuthToken} onChange={(e) => setTwilioAuthToken(e.target.value)} />
            </div>
          </>
        )}

        {providerType === 'SIGNALWIRE' && (
          <>
            <div className="space-y-1">
              <div>Project ID</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" value={swProjectId} onChange={(e) => setSwProjectId(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>API Key</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" value={swApiKey} onChange={(e) => setSwApiKey(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>API Secret</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" type="password" value={swApiSecret} onChange={(e) => setSwApiSecret(e.target.value)} />
            </div>
            <div className="space-y-1">
              <div>Space URL</div>
              <Input className="h-9 border-dark-border bg-dark-bg text-white placeholder:text-dark-text-secondary" placeholder="example.signalwire.com" value={swSpaceUrl} onChange={(e) => setSwSpaceUrl(e.target.value)} />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="border-dark-border bg-dark-bg text-white hover:bg-dark-bg/70"
          onClick={() => setStep('choose')}
        >
          Retour
        </Button>
        <Button
          type="button"
          disabled={saving}
          className="bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-60"
          onClick={() => void doSave()}
        >
          {saving ? 'Connexion\u2026' : 'Connecter et appeler'}
        </Button>
      </div>
    </div>
  );
}
