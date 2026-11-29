import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORGOT_PASSWORD_NEUTRAL_MESSAGE,
  isDuplicateSignUpResponse,
  mapSupabaseAuthErrorToIndonesian,
  parseRecoveryCallbackParams,
  parseRecoveryUrlError,
  resolveAuthRedirectUrl,
  validateDisplayName,
  validateEmailAddress,
  validatePasswordConfirmation,
  validatePasswordStrength,
} from './authValidation';

test('validateDisplayName enforces 2-60 char trimmed names', () => {
  assert.equal(validateDisplayName('').valid, false);
  assert.equal(validateDisplayName('A').valid, false);
  assert.equal(validateDisplayName('Budi Santoso').valid, true);
});

test('isDuplicateSignUpResponse detects obfuscated Supabase duplicate signUp identities=[]', () => {
  assert.equal(isDuplicateSignUpResponse(null), false);
  assert.equal(isDuplicateSignUpResponse({ user: { identities: [{ id: '1' }] }, session: null }), false);
  assert.equal(isDuplicateSignUpResponse({ user: { identities: [] }, session: { token: 'x' } }), false);
  assert.equal(isDuplicateSignUpResponse({ user: { identities: [] }, session: null }), true);
});

test('validateEmailAddress enforces non-empty valid email syntax', () => {
  assert.equal(validateEmailAddress('').valid, false);
  assert.equal(validateEmailAddress('bukan-email').valid, false);
  assert.equal(validateEmailAddress('user@domain').valid, false);
  assert.equal(validateEmailAddress('pembelajar@eduzone.id').valid, true);
});

test('validatePasswordStrength and validatePasswordConfirmation validate policy and match', () => {
  assert.equal(validatePasswordStrength('').valid, false);
  assert.equal(validatePasswordStrength('pendek1').valid, false);
  assert.equal(validatePasswordStrength('tanpaangka').valid, false);
  assert.equal(validatePasswordStrength('12345678').valid, false);
  assert.equal(validatePasswordStrength('EduZone2026').valid, true);

  assert.equal(validatePasswordConfirmation('EduZone2026', '').valid, false);
  assert.equal(validatePasswordConfirmation('EduZone2026', 'Beda2026').valid, false);
  assert.equal(validatePasswordConfirmation('EduZone2026', 'EduZone2026').valid, true);
});

test('mapSupabaseAuthErrorToIndonesian translates Supabase errors cleanly', () => {
  assert.match(mapSupabaseAuthErrorToIndonesian('Invalid login credentials'), /salah/i);
  assert.match(mapSupabaseAuthErrorToIndonesian('Email not confirmed'), /dikonfirmasi/i);
  assert.match(mapSupabaseAuthErrorToIndonesian('User already registered'), /sudah terdaftar/i);
  assert.match(mapSupabaseAuthErrorToIndonesian('Token expired (otp_expired)'), /kedaluwarsa/i);
  assert.match(mapSupabaseAuthErrorToIndonesian('PKCE code verifier not found'), /perangkat/i);
  assert.equal(
    FORGOT_PASSWORD_NEUTRAL_MESSAGE,
    'Jika alamat email terdaftar, instruksi pemulihan password akan dikirim ke email Anda.'
  );
});

test('parseRecoveryUrlError detects expired and invalid recovery hashes', () => {
  assert.deepEqual(parseRecoveryUrlError('', ''), { hasError: false, message: null });
  const expired = parseRecoveryUrlError('#error=access_denied&error_code=otp_expired', '');
  assert.equal(expired.hasError, true);
  assert.match(expired.message || '', /kedaluwarsa/i);

  const invalid = parseRecoveryUrlError('', '?error=invalid_request');
  assert.equal(invalid.hasError, true);
  assert.match(invalid.message || '', /tidak valid/i);
});

test('parseRecoveryCallbackParams detects implicit recovery hashes, token_hash, PKCE codes, and errors', () => {
  assert.deepEqual(
    parseRecoveryCallbackParams('#access_token=abc&type=recovery', ''),
    { isRecovery: true, tokenHash: null, code: null, hasAuthError: false }
  );
  assert.deepEqual(
    parseRecoveryCallbackParams('', '?token_hash=th_123&type=recovery'),
    { isRecovery: true, tokenHash: 'th_123', code: null, hasAuthError: false }
  );
  assert.deepEqual(
    parseRecoveryCallbackParams('', '?code=pkce_xyz'),
    { isRecovery: false, tokenHash: null, code: 'pkce_xyz', hasAuthError: false }
  );
  assert.deepEqual(
    parseRecoveryCallbackParams('#error=access_denied&error_code=otp_expired', ''),
    { isRecovery: false, tokenHash: null, code: null, hasAuthError: true }
  );
});

test('resolveAuthRedirectUrl avoids localhost when a public app URL is available', () => {
  assert.equal(
    resolveAuthRedirectUrl(
      'http://localhost:3000',
      '/reset-password',
      'https://eduzone-kamus.vercel.app/'
    ),
    'https://eduzone-kamus.vercel.app/reset-password'
  );
  assert.equal(
    resolveAuthRedirectUrl(
      'https://ais-dev-demo.asia-southeast1.run.app',
      '/reset-password',
      'https://eduzone-kamus.vercel.app'
    ),
    'https://ais-dev-demo.asia-southeast1.run.app/reset-password'
  );
  assert.equal(
    resolveAuthRedirectUrl('http://localhost:3000', '/reset-password', 'http://localhost:3000'),
    'http://localhost:3000/reset-password'
  );
});
