export interface ValidationCheckResult {
  valid: boolean;
  error?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmailAddress(email: string): ValidationCheckResult {
  const clean = email.trim();
  if (!clean) {
    return { valid: false, error: 'Alamat email wajib diisi.' };
  }
  if (!EMAIL_PATTERN.test(clean)) {
    return { valid: false, error: 'Format alamat email tidak valid. Contoh: nama@email.com.' };
  }
  return { valid: true };
}

export function validatePasswordStrength(
  password: string,
  options?: { requireComplexity?: boolean }
): ValidationCheckResult {
  if (!password) {
    return { valid: false, error: 'Kata sandi wajib diisi.' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Kata sandi minimal 8 karakter.' };
  }
  if (options?.requireComplexity !== false) {
    const hasLetter = /[A-Za-z]/.test(password);
    const hasDigit = /\d/.test(password);
    if (!hasLetter || !hasDigit) {
      return {
        valid: false,
        error: 'Kata sandi harus mengandung kombinasi minimal satu huruf dan satu angka.',
      };
    }
  }
  return { valid: true };
}

export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string
): ValidationCheckResult {
  if (!confirmPassword) {
    return { valid: false, error: 'Konfirmasi kata sandi wajib diisi.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Kata sandi dan konfirmasi kata sandi tidak cocok.' };
  }
  return { valid: true };
}

export function mapSupabaseAuthErrorToIndonesian(rawMessage: string): string {
  const msg = (rawMessage || '').trim();
  const lower = msg.toLowerCase();

  if (!lower) {
    return 'Terjadi kendala saat memproses autentikasi. Silakan coba kembali.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Periksa kembali data masuk Anda.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email Anda belum dikonfirmasi. Silakan periksa kotak masuk atau folder spam pada email Anda.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Alamat email ini sudah terdaftar. Silakan masuk atau gunakan menu Lupa Sandi.';
  }
  if (lower.includes('password should be at least')) {
    return 'Kata sandi terlalu pendek. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.';
  }
  if (lower.includes('new password should be different')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired')) {
    return 'Tautan pemulihan kata sandi sudah kedaluwarsa. Silakan ajukan permintaan Lupa Sandi baru.';
  }
  if (lower.includes('invalid') && (lower.includes('token') || lower.includes('grant'))) {
    return 'Token atau tautan pemulihan tidak valid. Silakan kirim ulang permintaan Lupa Sandi.';
  }
  if (lower.includes('code verifier') || lower.includes('pkce')) {
    return 'Tautan pemulihan dibuka pada peramban atau perangkat yang berbeda dari saat permintaan dibuat. Silakan ajukan Lupa Sandi ulang dari perangkat yang sama.';
  }
  if (lower.includes('redirect') && (lower.includes('not allowed') || lower.includes('invalid'))) {
    return 'URL pengalihan pemulihan kata sandi belum diizinkan pada konfigurasi Supabase Authentication.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('security purposes')) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Mohon tunggu sekitar satu menit lalu coba lagi.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Koneksi ke layanan autentikasi terganggu. Periksa jaringan internet Anda dan coba kembali.';
  }
  return msg;
}

export function parseRecoveryUrlError(
  hash: string,
  search: string
): { hasError: boolean; message: string | null } {
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const hashParams = new URLSearchParams(cleanHash);
  const queryParams = new URLSearchParams(cleanSearch);

  const errCode = hashParams.get('error_code') || queryParams.get('error_code') || '';
  const errName = hashParams.get('error') || queryParams.get('error') || '';
  const errDesc = hashParams.get('error_description') || queryParams.get('error_description') || '';

  if (!errCode && !errName && !errDesc) {
    return { hasError: false, message: null };
  }

  if (errCode === 'otp_expired' || errDesc.toLowerCase().includes('expired')) {
    return {
      hasError: true,
      message:
        'Tautan reset kata sandi telah kedaluwarsa atau sudah pernah digunakan. Silakan kirim ulang permintaan melalui Lupa Sandi.',
    };
  }
  return {
    hasError: true,
    message:
      'Tautan pemulihan kata sandi tidak valid atau gagal diverifikasi. Silakan minta tautan baru di menu Lupa Sandi.',
  };
}

export interface RecoveryCallbackParams {
  isRecovery: boolean;
  tokenHash: string | null;
  code: string | null;
  hasAuthError: boolean;
}

export function parseRecoveryCallbackParams(hash: string, search: string): RecoveryCallbackParams {
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const hashParams = new URLSearchParams(cleanHash);
  const queryParams = new URLSearchParams(cleanSearch);

  const type = (hashParams.get('type') || queryParams.get('type') || '').trim().toLowerCase();
  const tokenHash = queryParams.get('token_hash') || hashParams.get('token_hash') || null;
  const code = queryParams.get('code') || null;
  const errCheck = parseRecoveryUrlError(hash, search);

  return {
    isRecovery: type === 'recovery',
    tokenHash: type === 'recovery' ? tokenHash : null,
    code,
    hasAuthError: errCheck.hasError,
  };
}

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'localhost' || lower === '127.0.0.1' || lower === '0.0.0.0';
}

export function resolveAuthRedirectUrl(
  windowOrigin: string,
  targetPath: '/reset-password' | '/profil',
  publicAppUrl?: string | null
): string {
  const cleanPublic = (publicAppUrl || '').trim().replace(/\/+$/, '');
  const cleanOrigin = (windowOrigin || '').trim().replace(/\/+$/, '');

  if (cleanPublic) {
    try {
      const publicParsed = new URL(cleanPublic);
      if (
        (publicParsed.protocol === 'https:' || publicParsed.protocol === 'http:') &&
        !isLocalHostname(publicParsed.hostname)
      ) {
        if (!cleanOrigin) {
          return `${publicParsed.origin}${targetPath}`;
        }
        try {
          const originParsed = new URL(cleanOrigin);
          if (isLocalHostname(originParsed.hostname)) {
            return `${publicParsed.origin}${targetPath}`;
          }
        } catch {
          return `${publicParsed.origin}${targetPath}`;
        }
      }
    } catch {
      // Ignore malformed publicAppUrl and fall back to windowOrigin
    }
  }

  return `${cleanOrigin}${targetPath}`;
}

export function validateDisplayName(displayName: string): ValidationCheckResult {
  const clean = displayName.trim();
  if (!clean) {
    return { valid: false, error: 'Nama tampilan wajib diisi.' };
  }
  if (clean.length < 2 || clean.length > 60) {
    return { valid: false, error: 'Nama tampilan harus antara 2 hingga 60 karakter.' };
  }
  return { valid: true };
}

export function isDuplicateSignUpResponse(data?: {
  user?: { identities?: unknown[] | null } | null;
  session?: unknown | null;
} | null): boolean {
  if (!data?.user) return false;
  if (data.session) return false;
  return Array.isArray(data.user.identities) && data.user.identities.length === 0;
}

export const FORGOT_PASSWORD_NEUTRAL_MESSAGE =
  'Jika alamat email terdaftar, instruksi pemulihan password akan dikirim ke email Anda.';
