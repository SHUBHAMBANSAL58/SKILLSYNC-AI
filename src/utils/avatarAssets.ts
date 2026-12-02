/**
 * Deterministic SVG data-URI generators for avatars and technical architecture visuals.
 * Ensures zero broken external image dependencies in offline or hermetic environments.
 */

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getInitials(name: string): string {
  const parts = (name || 'SS').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function createInitialsAvatarSvg(
  name: string,
  startHex = '#4f46e5',
  endHex = '#06b6d4'
): string {
  const initials = escapeXml(getInitials(name));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${startHex}"/>
      <stop offset="100%" stop-color="${endHex}"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="24" fill="#080B18"/>
  <rect x="4" y="4" width="112" height="112" rx="22" fill="url(#g)" fill-opacity="0.24" stroke="url(#g)" stroke-width="2.5"/>
  <text x="60" y="68" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="700" fill="#f8fafc">${initials}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createArchitectureVisualSvg(
  prompt: string,
  aspectRatio: '1:1' | '16:9' | '4:3' | '3:4' | '9:16' = '16:9'
): string {
  const dims: Record<string, [number, number]> = {
    '1:1': [800, 800],
    '16:9': [1280, 720],
    '4:3': [1024, 768],
    '3:4': [768, 1024],
    '9:16': [720, 1280],
  };
  const [w, h] = dims[aspectRatio] || [1280, 720];
  const label = escapeXml((prompt || 'SkillSync AI Neural Architecture').slice(0, 68));
  const cx = Math.round(w / 2);
  const cy = Math.round(h / 2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#080B18"/>
    </radialGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="50%" stop-color="#06b6d4"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g stroke="#334155" stroke-opacity="0.35" stroke-width="1">
    <line x1="0" y1="${cy}" x2="${w}" y2="${cy}"/>
    <line x1="${cx}" y1="0" x2="${cx}" y2="${h}"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.round(Math.min(w, h) * 0.28)}" fill="none" stroke="url(#accent)" stroke-opacity="0.55" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.round(Math.min(w, h) * 0.16)}" fill="none" stroke="#22d3ee" stroke-opacity="0.7" stroke-width="1.5" stroke-dasharray="6 6"/>
  </g>
  <g fill="#0f172a" stroke="url(#accent)" stroke-width="2">
    <circle cx="${cx}" cy="${cy}" r="34"/>
    <circle cx="${cx - 190}" cy="${cy - 80}" r="22"/>
    <circle cx="${cx + 190}" cy="${cy - 80}" r="22"/>
    <circle cx="${cx - 190}" cy="${cy + 80}" r="22"/>
    <circle cx="${cx + 190}" cy="${cy + 80}" r="22"/>
  </g>
  <g stroke="#38bdf8" stroke-opacity="0.6" stroke-width="2">
    <line x1="${cx}" y1="${cy}" x2="${cx - 190}" y2="${cy - 80}"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + 190}" y2="${cy - 80}"/>
    <line x1="${cx}" y1="${cy}" x2="${cx - 190}" y2="${cy + 80}"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + 190}" y2="${cy + 80}"/>
  </g>
  <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#67e8f9">CORE</text>
  <rect x="${cx - 300}" y="${h - 92}" width="600" height="54" rx="12" fill="#080B18" fill-opacity="0.85" stroke="#4f46e5" stroke-opacity="0.45"/>
  <text x="${cx}" y="${h - 68}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" fill="#818cf8">SKILLSYNC AI • ARCHITECTURAL BLUEPRINT</text>
  <text x="${cx}" y="${h - 49}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#cbd5e1">${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
