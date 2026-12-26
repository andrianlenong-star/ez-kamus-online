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

const SUPABASE_FETCH_TIMEOUT_MS = 2200;
const SUPABASE_CIRCUIT_COOLDOWN_MS = 45_000;

let supabaseUnreachableUntilMs = 0;

export function isSupabaseNetworkError(err: unknown): boolean {
  if (!err) return false;
  const msg = String(
    typeof err === 'string'
      ? err
      : (err as { message?: string; details?: string; hint?: string })?.message ||
          (err as { details?: string })?.details ||
          err
  ).toLowerCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('networkerror') ||
    msg.includes('enotfound') ||
    msg.includes('econnrefused') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('eai_again') ||
    msg.includes('und_err_connect_timeout') ||
    msg.includes('aborterror') ||
    msg.includes('the operation was aborted') ||
    msg.includes('supabase sementara tidak terjangkau')
  );
}

export function isSupabaseCircuitOpen(): boolean {
  return Date.now() < supabaseUnreachableUntilMs;
}

export function markSupabaseUnreachable(cooldownMs = SUPABASE_CIRCUIT_COOLDOWN_MS): void {
  supabaseUnreachableUntilMs = Date.now() + cooldownMs;
}

export function resetSupabaseCircuitBreaker(): void {
  supabaseUnreachableUntilMs = 0;
}

function buildSyntheticUnreachableResponse(): Response {
  return new Response(
    JSON.stringify({
      message: 'fetch failed (Supabase sementara tidak terjangkau)',
      details: 'Supabase unreachable or request timed out; circuit breaker active.',
      hint: '',
      code: 'SUPABASE_UNREACHABLE',
    }),
    {
      status: 504,
      statusText: 'Gateway Timeout',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

const resilientSupabaseFetch: typeof fetch = async (input, init) => {
  if (isSupabaseCircuitOpen()) {
    return buildSyntheticUnreachableResponse();
  }

  const controller = new AbortController();
  const externalSignal = init?.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), SUPABASE_FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(input, {
      ...init,
      signal: controller.signal,
    });
    // Reachable! Close circuit breaker on any HTTP response from Supabase.
    supabaseUnreachableUntilMs = 0;
    return res;
  } catch (err) {
    if (externalSignal?.aborted) {
      throw err;
    }
    markSupabaseUnreachable();
    // Return HTTP 504 instead of throwing TypeError so @supabase/postgrest-js
    // does not waste 1s+2s+4s (7s) retrying an unreachable endpoint.
    return buildSyntheticUnreachableResponse();
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
};

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isServerSupabaseConfigured) return null;
  if (!adminClient) {
    adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        fetch: resilientSupabaseFetch,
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
  if (clientOverride === undefined && isSupabaseCircuitOpen()) return null;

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
