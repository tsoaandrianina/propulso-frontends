export const statuses = [
  "AVAILABLE",
  "OPTIONED",
  "RESERVED",
  "SIGNED",
  "DELIVERED",
  "UNAVAILABLE",
] as const;

export const STATUS_LABELS = {
  AVAILABLE: "Libre",
  OPTIONED: "Optionné",
  RESERVED: "Réservé",
  SIGNED: "Acté",
  DELIVERED: "Livré",
  UNAVAILABLE: "Indisponible",
} as const;

export type Status = (typeof statuses)[number];
