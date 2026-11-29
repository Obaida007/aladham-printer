/**
 * طبقة النداء على الواجهة البرمجية. مسار /api يُحوَّل إلى NestJS
 * عبر rewrites في next.config.ts، فلا حاجة لعنوان مطلق في المتصفّح.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** رمز خاص ترسله الخدمة عند اختلال توازن الكبسات */
  get isImbalanced() {
    return (this.body as { code?: string } | undefined)?.code === 'IMBALANCED';
  }

  get remaining(): number | undefined {
    return (this.body as { remaining?: number } | undefined)?.remaining;
  }
}

const base = typeof window === 'undefined' ? (process.env.API_URL ?? 'http://localhost:3001') : '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${base}/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });

  if (!res.ok) {
    let body: unknown;
    let message = `فشل الطلب (${res.status})`;
    try {
      body = await res.json();
      const m = (body as { message?: unknown }).message;
      if (typeof m === 'string') message = m;
      else if (Array.isArray(m)) message = m.join(' · ');
      else if (m && typeof m === 'object' && 'message' in m) {
        message = String((m as { message: unknown }).message);
        body = m;
      }
    } catch {
      /* الاستجابة ليست JSON */
    }
    throw new ApiError(message, res.status, body);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}
