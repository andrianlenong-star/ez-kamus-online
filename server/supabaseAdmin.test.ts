import test from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import { verifySupabaseUserFromHeader } from './supabaseAdmin';

function createMockSupabaseClient(options: {
  authUser?: {
    id: string;
    email?: string;
    created_at?: string;
    email_confirmed_at?: string | null;
    user_metadata?: Record<string, unknown>;
  } | null;
  authError?: { message: string } | null;
  profileRow?: Record<string, unknown> | null;
}): SupabaseClient {
  return {
    auth: {
      getUser: async () => ({
        data: { user: options.authUser ?? null },
        error: options.authError ?? null,
      }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: options.profileRow ?? null,
            error: null,
          }),
          single: async () => ({
            data: options.profileRow ?? null,
            error: null,
          }),
        }),
      }),
    }),
  } as unknown as SupabaseClient;
}

test('verifySupabaseUserFromHeader rejects missing, non-Bearer, or empty tokens', async () => {
  const client = createMockSupabaseClient({
    authUser: { id: 'u-1', email: 'admin@eduzone.id' },
    profileRow: { role: 'admin' },
  });

  assert.equal(await verifySupabaseUserFromHeader(undefined, client), null);
  assert.equal(await verifySupabaseUserFromHeader('', client), null);
  assert.equal(await verifySupabaseUserFromHeader('Basic abc123', client), null);
  assert.equal(await verifySupabaseUserFromHeader('Bearer   ', client), null);
});

test('verifySupabaseUserFromHeader rejects invalid or expired JWTs', async () => {
  const client = createMockSupabaseClient({
    authUser: null,
    authError: { message: 'JWT expired' },
    profileRow: { role: 'admin' },
  });

  const res = await verifySupabaseUserFromHeader('Bearer invalid.jwt.token', client);
  assert.equal(res, null);
});

test('verifySupabaseUserFromHeader returns regular user role and metadata without privilege escalation', async () => {
  const regularClient = createMockSupabaseClient({
    authUser: {
      id: 'user-123',
      email: 'siswa@eduzone.id',
      created_at: '2026-10-01T00:00:00Z',
      email_confirmed_at: '2026-10-01T00:05:00Z',
      user_metadata: { display_name: 'Siti Aminah' },
    },
    profileRow: { role: 'user', admin: 'false' },
  });
  const missingProfileClient = createMockSupabaseClient({
    authUser: { id: 'user-456', email: 'baru@eduzone.id' },
    profileRow: null,
  });

  const regular = await verifySupabaseUserFromHeader('Bearer valid-user-token', regularClient);
  assert.deepEqual(regular, {
    userId: 'user-123',
    email: 'siswa@eduzone.id',
    role: 'user',
    displayName: 'Siti Aminah',
    avatarUrl: null,
    createdAt: '2026-10-01T00:00:00Z',
    emailConfirmed: true,
  });

  const fallbackUser = await verifySupabaseUserFromHeader(
    'Bearer valid-new-token',
    missingProfileClient
  );
  assert.equal(fallbackUser?.role, 'user');
});

test('verifySupabaseUserFromHeader verifies admin role from role or text admin column', async () => {
  const adminRoleClient = createMockSupabaseClient({
    authUser: { id: 'admin-1', email: 'andrian.lenong@gmail.com' },
    profileRow: { role: 'admin', admin: null },
  });
  const adminTextTrueClient = createMockSupabaseClient({
    authUser: { id: 'admin-2', email: 'andrian.lenong@gmail.com' },
    profileRow: { role: 'user', admin: 'true' },
  });
  const adminTextAdminClient = createMockSupabaseClient({
    authUser: { id: 'admin-3', email: 'andrian.lenong@gmail.com' },
    profileRow: { role: 'user', admin: 'admin' },
  });

  assert.equal((await verifySupabaseUserFromHeader('Bearer tok-1', adminRoleClient))?.role, 'admin');
  assert.equal((await verifySupabaseUserFromHeader('Bearer tok-2', adminTextTrueClient))?.role, 'admin');
  assert.equal((await verifySupabaseUserFromHeader('Bearer tok-3', adminTextAdminClient))?.role, 'admin');
});
