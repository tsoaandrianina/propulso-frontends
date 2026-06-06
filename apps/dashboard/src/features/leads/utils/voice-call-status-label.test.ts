import { describe, expect, it } from 'vitest';
import { voiceCallStatusLabel } from './voice-call-status-label';

describe('voiceCallStatusLabel', () => {
  it('maps known API statuses to French', () => {
    expect(voiceCallStatusLabel('COMPLETED')).toBe('Terminé');
    expect(voiceCallStatusLabel('RINGING')).toBe('Sonnerie');
  });

  it('returns raw status for unknown values', () => {
    expect(voiceCallStatusLabel('CUSTOM')).toBe('CUSTOM');
  });
});
