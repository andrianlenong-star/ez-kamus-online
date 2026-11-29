export class ApiRequestError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export function formatHttpErrorMessage(
  status: number,
  serverMessage?: unknown,
  serverCode?: unknown
): string {
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage.trim();
  }
  const code = typeof serverCode === 'string' ? serverCode : '';
  if (code === 'SUPABASE_SCHEMA_MISSING') {
    return 'Tabel basis data Supabase belum lengkap. Jalankan migrasi SQL terbaru terlebih dahulu.';
  }
  if (status === 400) {
    return 'Data atau parameter permintaan tidak valid. Periksa kembali isian Anda.';
  }
  if (status === 401) {
    return 'Sesi masuk tidak ditemukan atau sudah kedaluwarsa. Silakan masuk kembali.';
  }
  if (status === 403) {
    return 'Anda tidak memiliki izin akses untuk melakukan tindakan ini.';
  }
  if (status === 404) {
    return 'Layanan atau data yang diminta tidak ditemukan (404). Pastikan server backend aktif.';
  }
  if (status === 429) {
    return 'Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu beberapa saat lalu coba lagi.';
  }
  if (status === 502 || status === 504) {
    return 'Layanan server eksternal tidak merespons tepat waktu. Silakan coba lagi sebentar lagi.';
  }
  if (status === 503) {
    return 'Layanan sedang tidak tersedia sementara. Coba lagi beberapa saat lagi.';
  }
  if (status >= 500) {
    return `Terjadi gangguan internal pada server (${status}). Silakan coba beberapa saat lagi.`;
  }
  return `Permintaan gagal (kode ${status}).`;
}

export async function apiRequest<T>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const { method = 'GET', body, headers = {}, signal } = options;
  const finalHeaders: Record<string, string> = { ...headers };
  if (body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new ApiRequestError('Permintaan dibatalkan atau melebihi batas waktu.', 408, 'REQUEST_TIMEOUT');
    }
    throw new ApiRequestError(
      'Gagal terhubung ke server aplikasi. Periksa koneksi internet Anda lalu coba lagi.',
      0,
      'NETWORK_ERROR'
    );
  }

  const rawText = await res.text().catch(() => '');
  let data: Record<string, unknown> = {};
  if (rawText) {
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed === 'object') {
        data = parsed as Record<string, unknown>;
      }
    } catch {
      // Non-JSON response (e.g., HTML 404/500 gateway error from hosting proxy)
      if (!res.ok) {
        throw new ApiRequestError(formatHttpErrorMessage(res.status), res.status);
      }
      throw new ApiRequestError(
        'Server mengembalikan format respons yang tidak dikenali.',
        res.status || 502,
        'INVALID_JSON_RESPONSE'
      );
    }
  }

  if (!res.ok) {
    const code = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiRequestError(
      formatHttpErrorMessage(res.status, data.error || data.message, code),
      res.status,
      code
    );
  }
  return data as T;
}

export function buildAuthHeaders(
  accessToken?: string | null,
  extraHeaders?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = { ...(extraHeaders || {}) };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  return headers;
}
