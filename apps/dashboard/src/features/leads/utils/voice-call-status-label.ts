/** Libellés français pour les statuts renvoyés par l’API des appels Twilio. */
export function voiceCallStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    INITIATED: 'Initialisé',
    RINGING: 'Sonnerie',
    IN_PROGRESS: 'En cours',
    COMPLETED: 'Terminé',
    BUSY: 'Occupé',
    NO_ANSWER: 'Pas de réponse',
    FAILED: 'Échec',
    CANCELED: 'Annulé',
  };
  return labels[status] ?? status;
}
