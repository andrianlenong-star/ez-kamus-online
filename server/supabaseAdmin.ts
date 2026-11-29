import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { resolveUserRoleFromProfileRow } from '../src/utils/profileProgressEngine.js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const isServerSupabaseConfigured = Boolean(
  supabaseUrl &&
    serviceRoleKey &&
    supabaseUrl.startsWith('http') &&
    serviceRoleKey.length > 20
);

export const isAuthSupabaseConfigured = Boolean(
  supabaseUrl &&
    anonKey &&
    supabaseUrl.startsWith('http') &&
    anonKey.length > 20
);

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isServerSupabaseConfigured) return null;
  if (!adminClient) {
    adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return adminClient;
}

export interface VerifiedSupabaseUser {
  userId: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  displayName?: string;
  avatarUrl?: string | null;
  createdAt?: string;
  emailConfirmed?: boolean;
}

export async function verifySupabaseUserFromHeader(
  authHeader?: string,
  clientOverride?: SupabaseClient | null
): Promise<VerifiedSupabaseUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const client = clientOverride !== undefined ? clientOverride : getSupabaseAdmin();
  if (!client) return null;

  const { data: userData, error } = await client.auth.getUser(token);
  if (error || !userData?.user) return null;

  const authUser = userData.user;
  const query = client.from('user_profiles').select('*').eq('id', authUser.id) as unknown as {
    maybeSingle?: () => Promise<{ data: Record<string, unknown> | null }>;
    single: () => Promise<{ data: Record<string, unknown> | null }>;
  };
  const profileResult =
    typeof query.maybeSingle === 'function'
      ? await query.maybeSingle()
      : await query.single();

  const profile = profileResult?.data || null;
  const role = resolveUserRoleFromProfileRow(
    profile as { role?: unknown; admin?: unknown } | null
  );

  const rawMeta = (authUser.user_metadata || {}) as Record<string, unknown>;
  const metaName =
    typeof rawMeta.display_name === 'string' && rawMeta.display_name.trim()
      ? rawMeta.display_name.trim()
      : typeof rawMeta.full_name === 'string' && rawMeta.full_name.trim()
        ? rawMeta.full_name.trim()
        : undefined;
  const metaAvatar =
    typeof rawMeta.avatar_url === 'string' && rawMeta.avatar_url.trim()
      ? rawMeta.avatar_url.trim()
      : null;

  return {
    userId: authUser.id,
    email: authUser.email || '',
    role,
    displayName: metaName,
    avatarUrl: metaAvatar,
    createdAt: authUser.created_at || undefined,
    emailConfirmed: Boolean(authUser.email_confirmed_at),
  };
}
