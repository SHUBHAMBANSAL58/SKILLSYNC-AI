/**
 * External URL sanitization & deterministic credential digest utilities.
 */

const SAFE_HTTP_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Validates that a user-provided external URL uses http:// or https://.
 * Rejects javascript:, data:, vbscript:, file:, or malformed URLs by returning the safe fallback.
 */
export function sanitizeExternalHttpUrl(rawUrl: string | undefined | null, fallbackUrl = 'https://skillsync.ai'): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return fallbackUrl;

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return fallbackUrl;
    }
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

/**
 * Deterministic 128-bit FNV-1a fingerprint for verifiable passport exports
 * (no Math.random() needed when exporting deterministic credential metadata).
 */
export function computeDeterministicDigest(payload: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  let h3 = 0x9e3779b9;
  let h4 = 0x85ebca6b;

  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (c << 1), 0xc2b2ae35) >>> 0;
    h4 = Math.imul(h4 ^ (c + 31), 0x27d4eb2f) >>> 0;
  }

  return (
    '0x' +
    [h1, h2, h3, h4]
      .map((n) => n.toString(16).padStart(8, '0'))
      .join('')
  );
}
