/**
 * Dictionary mapping orientation codes to French labels
 */
export const ORIENTATION_LABELS = {
  NORTH: 'Nord',
  SOUTH: 'Sud',
  EAST: 'Est',
  WEST: 'Ouest',
  NORTH_EAST: 'Nord-Est',
  NORTH_WEST: 'Nord-Ouest',
  SOUTH_EAST: 'Sud-Est',
  SOUTH_WEST: 'Sud-Ouest',
  THROUGH: 'Traversant',
} as const;

/**
 * Orientation type derived automatically from the dictionary keys
 */
export type Orientation = keyof typeof ORIENTATION_LABELS;

/**
 * Utility function to get the French label of an orientation
 *
 * @param orientation - The orientation code (e.g. "SOUTH_WEST")
 * @returns The French label (e.g. "Sud-Ouest") or "N/A" if undefined
 */
export function getOrientationLabel(
  orientation: Orientation | null | undefined
): string {
  if (!orientation) {
    return 'N/A';
  }

  return ORIENTATION_LABELS[orientation];
}

/**
 * Safe utility function when the orientation comes from an API
 * and is not strictly typed
 *
 * @param orientation - Raw orientation value from backend
 * @returns The French label or "N/A" if the value is invalid
 */
export function getOrientationLabelFromApi(
  orientation: string | null | undefined
): string {
  if (!orientation) {
    return 'N/A';
  }

  if (orientation in ORIENTATION_LABELS) {
    return ORIENTATION_LABELS[orientation as Orientation];
  }

  return 'N/A';
}
