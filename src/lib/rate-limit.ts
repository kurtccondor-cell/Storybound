import 'server-only'

type Entry = { count: number; resetAt: number }
const buckets = new Map<string, Entry>()

export function consumeRateLimit(
  key: string,
  limit = 5,
  windowMs = 15 * 60 * 1000,
) {
  const now = Date.now()
  const entry = buckets.get(key)
  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (entry.count >= limit) return false
  entry.count += 1
  return true
}

export function requestKey(request: Request, action: string) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return `${action}:${forwarded || 'unknown'}`
}
