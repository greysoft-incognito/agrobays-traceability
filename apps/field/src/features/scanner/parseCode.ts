/** Accepts a scanned label (bare code or trace URL) and returns the crate or batch code. */
export function parseCode(raw: string): string | null {
  const trimmed = raw.trim();
  const last = trimmed.split(/[/?#]/).filter(Boolean).pop() ?? '';
  const candidate = (trimmed.includes('/') ? last : trimmed).toUpperCase();

  return /^[A-Z]{1,4}-\d{2,6}(-[A-Z])?$/.test(candidate) ? candidate : null;
}
