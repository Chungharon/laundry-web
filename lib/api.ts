/**
 * Calls to the Django API, which this site proxies at /api (see next.config.ts).
 *
 * Sign-in lives in HttpOnly cookies, so there is no token to handle here. When a
 * request comes back 401 the short-lived access cookie has probably expired, so we
 * refresh once and retry before giving up.
 */

export type ApiError = {
  ok: false
  status: number
  message: string
  /** Per-field messages, keyed like the API's fields (email, password, code, …). */
  fields: Record<string, string>
  /** For code problems: invalid | expired | locked | unknown | cooldown. */
  reason?: string
  /** Seconds until another code can be requested (reason === 'cooldown'). */
  retryAfter?: number
}
export type ApiResult<T> = ({ ok: true; status: number } & { data: T }) | ApiError

const OFFLINE = 'You seem to be offline. Check your connection and try again.'
const GENERIC = 'Something went wrong. Please try again.'

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  return fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  })
}

let refreshing: Promise<boolean> | null = null
/** One refresh at a time, shared by every request that needs it. */
function refreshSession(): Promise<boolean> {
  refreshing ??= send('POST', '/auth/refresh')
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export async function api<T = null>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
  opts: { retryOn401?: boolean } = { retryOn401: true }
): Promise<ApiResult<T>> {
  try {
    let res = await send(method, path, body)
    if (res.status === 401 && opts.retryOn401 && (await refreshSession())) {
      res = await send(method, path, body)
    }
    const text = await res.text()
    let json: Record<string, unknown> | null = null
    try {
      json = text ? JSON.parse(text) : null
    } catch {
      json = null
    }
    if (res.ok) return { ok: true, status: res.status, data: json as T }
    return {
      ok: false,
      status: res.status,
      message: typeof json?.message === 'string' ? json.message : res.status === 429 ? 'Too many tries. Wait a moment and try again.' : GENERIC,
      fields: (json?.fields as Record<string, string>) ?? {},
      reason: typeof json?.reason === 'string' ? json.reason : undefined,
      retryAfter: typeof json?.retryAfter === 'number' ? json.retryAfter : undefined,
    }
  } catch {
    return { ok: false, status: 0, message: OFFLINE, fields: {} }
  }
}
