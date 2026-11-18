/* Global .ap-* Glassmorphism & System Token Styles now live in src/styles.scss to eliminate per-component CSS duplication and style budget overhead. */
export const ADMIN_SHARED_STYLES = '';

export function avatarToneClass(seed: string): string {
  const tones = ['ap-avatar--blue', 'ap-avatar--red', 'ap-avatar--green', 'ap-avatar--purple', 'ap-avatar--orange'];
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return tones[sum % tones.length];
}

export function nameInitials(fullName: string): string {
  const clean = fullName.replace(/^(Eng\.|S\.|Dr\.)\s+/i, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase() || 'BZ';
}

export function verificationBadgeClass(state: string): string {
  switch (state) {
    case 'Verified':
      return 'ap-badge ap-badge--green';
    case 'Pending Review':
    case 'Needs Information':
      return 'ap-badge ap-badge--amber';
    case 'Appealed':
      return 'ap-badge ap-badge--purple';
    case 'Rejected':
    case 'Revoked':
    case 'Expired':
      return 'ap-badge ap-badge--red';
    default:
      return 'ap-badge ap-badge--slate';
  }
}

export function accountBadgeClass(state: string): string {
  switch (state) {
    case 'Active':
      return 'ap-badge ap-badge--green';
    case 'Suspended':
      return 'ap-badge ap-badge--red';
    case 'Pending':
      return 'ap-badge ap-badge--amber';
    default:
      return 'ap-badge ap-badge--slate';
  }
}

export function roleDisplayLabel(role: string): string {
  switch (role) {
    case 'ProjectOwner':
      return 'Project Owner';
    case 'ContractorPM':
      return 'Main Contractor';
    case 'SiteSupervisor':
    case 'SiteEngineer':
      return 'Contractor Staff';
    case 'PlatformAdmin':
      return 'Platform Admin';
    default:
      return role;
  }
}

export function triggerCsvDownload(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (v: string | number): string => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
