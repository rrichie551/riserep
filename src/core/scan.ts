/** Normalize a scanned barcode / QR payload so tiny reader differences don't fail the mission. */
export function normalizeCode(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function codesMatch(expected: string | undefined, scanned: string): boolean {
  if (!expected) return false;
  return normalizeCode(expected) === normalizeCode(scanned);
}

/** Text for a printable QR "stop code" the user can stick somewhere. */
export function makeStopCode(seed: number): string {
  return `riserep-stop-${Math.abs(Math.floor(seed)).toString(36)}`;
}
