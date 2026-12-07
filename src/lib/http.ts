/**
 * Klien HTTP untuk API Laravel Xploria (`/api/v1`).
 *
 * Perilaku sama dengan ApiService di aplikasi Flutter supaya kedua klien
 * memperlakukan server dengan cara yang sama:
 * - Login portal memakai COOKIE SESI httpOnly (Sanctum SPA), bukan token di
 *   localStorage — token tidak bisa dicuri lewat XSS. Setiap request tulis
 *   membawa header X-XSRF-TOKEN dari cookie XSRF-TOKEN (perlindungan CSRF).
 * - Setiap POST/PUT/PATCH/DELETE membawa `Idempotency-Key`; bila jaringan
 *   putus / server sibuk, request diulang dengan kunci SAMA → server tidak
 *   menyimpan data dobel.
 * - GET memakai ETag (`If-None-Match`): data yang tidak berubah dijawab 304
 *   dan diambil dari cache memori, data yang berubah langsung tersinkron.
 */

// Selalu domain yang sama: produksi disajikan Laravel, dev memakai proxy Vite
// (vite.config.ts) — syarat agar cookie sesi & CSRF bekerja.
const BASE_URL = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '');
const TIMEOUT_MS = 15_000;
const MAX_RETRIES = 2;

/** Dipancarkan saat server menolak token (kedaluwarsa / dicabut) → tampilkan login. */
export const UNAUTHORIZED_EVENT = 'xploria:unauthorized';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type RequestOptions = {
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  idempotencyKey?: string;
  signal?: AbortSignal;
};

// ------------------------------------------------------------------ sesi & CSRF

// Token lama dari versi sebelumnya: hapus dari localStorage.
try {
  window.localStorage.removeItem('xploria:api-token');
} catch {
  /* storage diblokir */
}

let signedIn = false;

/** Dipanggil portalApi saat login/logout: menentukan apakah 401 berarti "sesi habis". */
export function setSignedIn(value: boolean) {
  signedIn = value;
  etagCache.clear(); // data per-user tidak boleh bocor antar akun
}

function xsrfToken(): string | null {
  const m = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : null;
}

let csrfRequest: Promise<void> | null = null;

/** Pastikan cookie XSRF-TOKEN ada (GET /sanctum/csrf-cookie). */
function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && xsrfToken()) return Promise.resolve();
  csrfRequest ??= fetch(new URL('/sanctum/csrf-cookie', window.location.origin), {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  })
    .then(() => undefined)
    .finally(() => {
      csrfRequest = null;
    });
  return csrfRequest;
}

// ------------------------------------------------------------------ util

export function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

const etagCache = new Map<string, { etag: string; data: unknown }>();

function buildUrl(path: string, query?: RequestOptions['query']) {
  // Base kedua dipakai bila BASE_URL relatif ("/api/v1").
  const url = new URL(`${BASE_URL}/${path.replace(/^\/+/, '')}`, window.location.origin);
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  return url.toString();
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isRetryableStatus(status: number) {
  // 409 = request yang sama masih diproses (idempotency lock)
  return status === 409 || status === 502 || status === 503 || status === 504;
}

function errorMessage(status: number, body: unknown): string {
  if (body && typeof body === 'object') {
    const b = body as { message?: string; errors?: Record<string, string[] | string> };
    const first = b.errors ? Object.values(b.errors)[0] : undefined;
    if (Array.isArray(first) && first.length) return first[0];
    if (typeof first === 'string') return first;
    if (b.message) return b.message;
  }
  if (status === 429) return 'Terlalu banyak permintaan. Silakan coba beberapa saat lagi.';
  if (status >= 500) return 'Terjadi kendala pada server. Silakan coba beberapa saat lagi.';
  return `Permintaan gagal diproses (${status})`;
}

// ------------------------------------------------------------------ core

export async function apiRequest<T = unknown>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, opts.query);
  const isWrite = method !== 'GET';
  const idemKey = isWrite ? opts.idempotencyKey ?? newIdempotencyKey() : undefined;
  const canRetry = !isWrite || !path.replace(/^\/+/, '').startsWith('auth/');
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;

  for (let attempt = 0; ; attempt++) {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (isWrite) {
      await ensureCsrfCookie().catch(() => undefined);
      const xsrf = xsrfToken();
      if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;
    }
    if (idemKey) headers['Idempotency-Key'] = idemKey;
    if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

    const cached = !isWrite ? etagCache.get(url) : undefined;
    if (cached) headers['If-None-Match'] = cached.etag;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    opts.signal?.addEventListener('abort', () => controller.abort(), { once: true });

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        credentials: 'same-origin',
        body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (opts.signal?.aborted) throw err;
      if (canRetry && attempt < MAX_RETRIES) {
        await sleep(600 * (attempt + 1) ** 2);
        continue;
      }
      throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.', 0);
    }
    clearTimeout(timer);

    if (res.status === 304 && cached) return cached.data as T;

    // 419 = token CSRF kedaluwarsa (mis. sesi diperbarui): ambil yang baru, ulangi sekali.
    if (res.status === 419 && attempt < MAX_RETRIES) {
      await ensureCsrfCookie(true).catch(() => undefined);
      continue;
    }

    if (canRetry && attempt < MAX_RETRIES && isRetryableStatus(res.status)) {
      const retryAfter = Number(res.headers.get('Retry-After'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 600 * (attempt + 1) ** 2);
      continue;
    }

    const text = await res.text();
    const data: unknown = text ? safeJson(text) : null;

    if (res.status === 401 && signedIn) {
      setSignedIn(false);
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
    if (!res.ok) throw new ApiError(errorMessage(res.status, data), res.status, data);

    const etag = res.headers.get('ETag');
    if (!isWrite && etag) etagCache.set(url, { etag, data });

    return data as T;
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const api = {
  get: <T = unknown>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) =>
    apiRequest<T>('GET', path, { query, signal }),
  post: <T = unknown>(path: string, body?: unknown, idempotencyKey?: string) =>
    apiRequest<T>('POST', path, { body, idempotencyKey }),
  put: <T = unknown>(path: string, body?: unknown, idempotencyKey?: string) =>
    apiRequest<T>('PUT', path, { body, idempotencyKey }),
  patch: <T = unknown>(path: string, body?: unknown, idempotencyKey?: string) =>
    apiRequest<T>('PATCH', path, { body, idempotencyKey }),
  delete: <T = unknown>(path: string, body?: unknown, idempotencyKey?: string) =>
    apiRequest<T>('DELETE', path, { body, idempotencyKey }),
};
