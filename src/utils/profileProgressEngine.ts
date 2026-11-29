export type ResolvedUserRole = 'user' | 'moderator' | 'admin';

const TRUTHY_ADMIN_FLAGS = new Set(['admin', 'true', '1', 'yes', 'ya', 'superadmin']);

export function resolveUserRoleFromProfileRow(
  row?: { role?: unknown; admin?: unknown } | null
): ResolvedUserRole {
  if (!row || typeof row !== 'object') return 'user';

  const roleVal = typeof row.role === 'string' ? row.role.trim().toLowerCase() : '';
  if (roleVal === 'admin') return 'admin';

  const adminText =
    typeof row.admin === 'string'
      ? row.admin.trim().toLowerCase()
      : typeof row.admin === 'boolean'
        ? row.admin
          ? 'true'
          : 'false'
        : '';

  if (adminText && TRUTHY_ADMIN_FLAGS.has(adminText)) {
    return 'admin';
  }

  if (roleVal === 'moderator') return 'moderator';
  return 'user';
}

export function computeGameCounts(totalQuestions: number, correctCount: number): {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
} {
  const safeTotal = Number.isFinite(totalQuestions) && totalQuestions > 0 ? Math.round(totalQuestions) : 0;
  const safeCorrect =
    Number.isFinite(correctCount) && correctCount >= 0
      ? Math.min(safeTotal, Math.round(correctCount))
      : 0;
  return {
    totalQuestions: safeTotal,
    correctCount: safeCorrect,
    wrongCount: Math.max(0, safeTotal - safeCorrect),
  };
}

export interface AvatarValidationResult {
  valid: boolean;
  sanitized: string | null;
  error?: string;
}

export function validateAvatarUrlInput(rawInput?: string | null): AvatarValidationResult {
  if (rawInput === undefined || rawInput === null) {
    return { valid: true, sanitized: null };
  }
  const trimmed = String(rawInput).trim();
  if (!trimmed) {
    return { valid: true, sanitized: null };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.includes('<script')) {
    return { valid: false, sanitized: null, error: 'URL foto profil tidak diizinkan.' };
  }

  if (lower.startsWith('data:')) {
    return {
      valid: false,
      sanitized: null,
      error: 'Gunakan unggah berkas gambar atau tautan URL gambar HTTPS yang valid.',
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, sanitized: null, error: 'URL foto profil harus menggunakan http:// atau https://.' };
    }
    if (trimmed.length > 500) {
      return { valid: false, sanitized: null, error: 'URL foto profil terlalu panjang (maksimal 500 karakter).' };
    }
    return { valid: true, sanitized: parsed.toString() };
  } catch {
    return { valid: false, sanitized: null, error: 'Format URL foto profil tidak valid.' };
  }
}

export interface TrendGameInput {
  score: number;
  accuracyPercent: number;
  xpEarned: number;
  completedAt: string;
}

export interface TrendLearningInput {
  quizScore: number;
  updatedAt: string;
}

export interface LearningTrendPoint {
  dateKey: string;
  label: string;
  activitiesCount: number;
  gamesCount: number;
  modulesCount: number;
  totalScore: number;
  avgAccuracy: number;
  xpEarned: number;
}

const SHORT_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const FULL_MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDateTime(iso?: string | null, includeTime = false): string {
  if (!iso) return '-';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '-';
  const day = dt.getDate();
  const month = FULL_MONTHS_ID[dt.getMonth()] || '';
  const year = dt.getFullYear();
  if (!includeTime) {
    return `${day} ${month} ${year}`;
  }
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${day} ${SHORT_MONTHS_ID[dt.getMonth()] || ''} ${year}, ${hh}.${mm}`;
}

export function buildLearningTrendSeries(
  games: TrendGameInput[],
  learnings: TrendLearningInput[],
  maxDays = 10
): LearningTrendPoint[] {
  const buckets = new Map<
    string,
    {
      dateKey: string;
      label: string;
      gamesCount: number;
      modulesCount: number;
      totalScore: number;
      accuracySum: number;
      accuracySamples: number;
      xpEarned: number;
    }
  >();

  const ensureBucket = (iso: string) => {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    const dateKey = dt.toISOString().slice(0, 10);
    let existing = buckets.get(dateKey);
    if (!existing) {
      const label = `${dt.getUTCDate()} ${SHORT_MONTHS_ID[dt.getUTCMonth()] || ''}`;
      existing = {
        dateKey,
        label,
        gamesCount: 0,
        modulesCount: 0,
        totalScore: 0,
        accuracySum: 0,
        accuracySamples: 0,
        xpEarned: 0,
      };
      buckets.set(dateKey, existing);
    }
    return existing;
  };

  for (const g of games) {
    const bucket = ensureBucket(g.completedAt);
    if (!bucket) continue;
    bucket.gamesCount += 1;
    bucket.totalScore += Number.isFinite(g.score) ? Math.max(0, Math.round(g.score)) : 0;
    if (Number.isFinite(g.accuracyPercent)) {
      bucket.accuracySum += Math.max(0, Math.min(100, g.accuracyPercent));
      bucket.accuracySamples += 1;
    }
    bucket.xpEarned += Number.isFinite(g.xpEarned) ? Math.max(0, Math.round(g.xpEarned)) : 0;
  }

  for (const l of learnings) {
    const bucket = ensureBucket(l.updatedAt);
    if (!bucket) continue;
    bucket.modulesCount += 1;
    if (Number.isFinite(l.quizScore)) {
      bucket.accuracySum += Math.max(0, Math.min(100, l.quizScore));
      bucket.accuracySamples += 1;
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(-Math.max(1, maxDays))
    .map((b) => ({
      dateKey: b.dateKey,
      label: b.label,
      activitiesCount: b.gamesCount + b.modulesCount,
      gamesCount: b.gamesCount,
      modulesCount: b.modulesCount,
      totalScore: b.totalScore,
      avgAccuracy: b.accuracySamples > 0 ? Math.round(b.accuracySum / b.accuracySamples) : 0,
      xpEarned: b.xpEarned,
    }));
}

export function getUserInitials(displayName?: string | null, email?: string | null): string {
  const clean = (displayName || '').trim() || (email || '').split('@')[0] || 'E';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
