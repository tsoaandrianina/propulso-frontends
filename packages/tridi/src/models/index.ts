type Status =
  | "Libre"
  | "Réservé"
  | "Acté"
  | "Indisponible"
  | "Livré"
  | "Optionné";

export interface Unit {
  id: string;
  is_delete?: boolean;
  status: Status;
}

export interface Dot {
  id: string;
  frameId: number;
  x: number;
  y: number;
  recordingSessionId: string;
  title?: string;
  unit?: Unit;
}
