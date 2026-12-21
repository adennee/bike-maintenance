import type { KVNamespace } from '@cloudflare/workers-types'
import { Hono, type MiddlewareHandler } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { cors } from 'hono/cors'
import { neon } from '@neondatabase/serverless'
import { SignJWT, jwtVerify } from 'jose'

interface Env {
  PHOTOS?: KVNamespace
  DATABASE_URL: string
  JWT_SECRET: string
  /** Comma-separated extra allowed origins (e.g. custom domain when API is on a different host). */
  CORS_ORIGINS?: string
}

type Variables = {
  userId: string
}

const app = new Hono<{ Bindings: Env; Variables: Variables }>()

function parseExtraCorsOrigins(value: string | undefined): string[] {
  if (value == null || !value.trim()) return []
  return value.split(',').map((part) => part.trim()).filter(Boolean)
}

const DEV_CORS_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'] as const

// Same host as this worker (typical Pages: SPA + /api), local Vite, optional CORS_ORIGINS for split hosting.
app.use('*', cors({
  origin: (origin, c) => {
    const allowed = new Set<string>([
      new URL(c.req.url).origin,
      ...DEV_CORS_ORIGINS,
      ...parseExtraCorsOrigins(c.env.CORS_ORIGINS),
    ])
    if (!origin) return undefined
    return allowed.has(origin) ? origin : undefined
  },
  credentials: true,
}))

// --- Password helpers (PBKDF2 via Web Crypto — works in CF Workers) ---

async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key, 256
  )
  const toHex = (arr: Uint8Array) => Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('')
  return `pbkdf2:${toHex(salt)}:${toHex(new Uint8Array(bits))}`
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(':')
  if (parts.length !== 3 || parts[0] !== 'pbkdf2') return false
  const salt = new Uint8Array(parts[1].match(/.{2}/g)!.map(h => parseInt(h, 16)))
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key, 256
  )
  const computed = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('')
  return computed === parts[2]
}

// --- JWT helpers ---

function getSecret(env: Env) {
  return new TextEncoder().encode(env.JWT_SECRET)
}

async function createToken(userId: string, env: Env): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(getSecret(env))
}

async function verifyToken(token: string, env: Env): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(env))
    return payload.sub as string
  } catch {
    return null
  }
}

// --- Auth middleware ---

const authMiddleware: MiddlewareHandler<{ Bindings: Env; Variables: Variables }> = async (c, next) => {
  const token = getCookie(c, 'auth_token')
  if (!token) return c.json({ error: 'Unauthorized' }, 401)
  const userId = await verifyToken(token, c.env)
  if (!userId) return c.json({ error: 'Unauthorized' }, 401)
  c.set('userId', userId)
  await next()
}

// --- Auth routes ---

/** Secure cookies are not stored over HTTP; local dev uses http://localhost. */
function requestIsHttps(c: { req: { url: string } }): boolean {
  return new URL(c.req.url).protocol === 'https:'
}

/** Match on login and logout so the browser can clear the session cookie reliably. */
function authSessionCookieBase(c: { req: { url: string } }) {
  return {
    path: '/' as const,
    httpOnly: true,
    secure: requestIsHttps(c),
    sameSite: 'Strict' as const,
  }
}

// One-time password setup (only works while password_hash is 'PLACEHOLDER')
app.post('/api/auth/setup', async (c) => {
  const { email, password } = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT id, password_hash FROM users WHERE email = ${email}`
  if (!rows[0]) return c.json({ error: 'User not found' }, 404)
  if (rows[0].password_hash !== 'PLACEHOLDER') return c.json({ error: 'Account already set up' }, 403)
  const hash = await hashPassword(password)
  await sql`UPDATE users SET password_hash = ${hash} WHERE email = ${email}`
  return c.json({ ok: true })
})

app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT id, password_hash FROM users WHERE email = ${email}`
  if (!rows[0]) return c.json({ error: 'Invalid credentials' }, 401)
  if (rows[0].password_hash === 'PLACEHOLDER') return c.json({ error: 'Run /api/auth/setup first' }, 403)
  const valid = await verifyPassword(password, rows[0].password_hash)
  if (!valid) return c.json({ error: 'Invalid credentials' }, 401)
  const token = await createToken(rows[0].id, c.env)
  setCookie(c, 'auth_token', token, {
    ...authSessionCookieBase(c),
    maxAge: 60 * 60 * 24 * 30,
  })
  return c.json({ ok: true })
})

app.post('/api/auth/logout', (c) => {
  deleteCookie(c, 'auth_token', authSessionCookieBase(c))
  return c.json({ ok: true })
})

app.get('/api/auth/me', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT id, email FROM users WHERE id = ${c.get('userId')}`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

// --- Private photos ---

const maxPhotoBytes = 20 * 1024 * 1024

function photoType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  const header = String.fromCharCode(...bytes.subarray(0, 12))
  if (header.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png'
  if (header.startsWith('RIFF') && header.slice(8) === 'WEBP') return 'image/webp'
  if (header.startsWith('GIF87a') || header.startsWith('GIF89a')) return 'image/gif'
  return null
}

app.post('/api/photos', authMiddleware, async (c) => {
  if (!c.env.PHOTOS) return c.json({ error: 'Photo storage is unavailable.' }, 503)
  const length = Number(c.req.header('Content-Length'))
  if (!Number.isSafeInteger(length) || length <= 0 || length > maxPhotoBytes) {
    return c.json({ error: 'Choose a photo up to 20 MB.' }, 413)
  }
  const data = await c.req.arrayBuffer()
  const type = photoType(new Uint8Array(data))
  if (!type || type !== c.req.header('Content-Type')) {
    return c.json({ error: 'Choose a JPEG, PNG, WebP or GIF photo.' }, 415)
  }
  const id = crypto.randomUUID()
  await c.env.PHOTOS.put(c.get('userId') + '/' + id, data, { metadata: { type } })
  return c.json({ url: '/api/photos/' + id }, 201)
})

app.get('/api/photos/:id', authMiddleware, async (c) => {
  if (!c.env.PHOTOS) return c.json({ error: 'Photo storage is unavailable.' }, 503)
  const id = c.req.param('id')
  if (!/^[a-f0-9-]{36}$/.test(id)) return c.notFound()
  const key = c.get('userId') + '/' + id
  const { value, metadata } = await c.env.PHOTOS.getWithMetadata<{ type: string }>(key, 'stream')
  if (!value || !metadata) return c.notFound()
  return new Response(value, {
    headers: {
      'Content-Type': metadata.type,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  })
})

// --- Bikes ---

app.get('/api/bikes', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT * FROM bikes WHERE user_id = ${c.get('userId')} ORDER BY year DESC`
  return c.json(rows)
})

app.post('/api/bikes', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    INSERT INTO bikes (id, user_id, year, make, model, components, serial_number, photo_url, notes)
    VALUES (gen_random_uuid(), ${c.get('userId')}, ${body.year}, ${body.make}, ${body.model},
            ${body.components}, ${body.serial_number ?? ''}, ${body.photo_url ?? null}, ${body.notes ?? null})
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Failed to create bike' }, 500)
  return c.json(rows[0], 201)
})

app.get('/api/bikes/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT * FROM bikes WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.put('/api/bikes/:id', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    UPDATE bikes SET
      year = ${body.year}, make = ${body.make}, model = ${body.model},
      components = ${body.components}, serial_number = ${body.serial_number ?? ''},
      photo_url = ${body.photo_url ?? null}, notes = ${body.notes ?? null},
      updated_at = NOW()
    WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.delete('/api/bikes/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  await sql`DELETE FROM bikes WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  return c.json({ ok: true })
})

// --- Wheelsets ---

app.get('/api/wheelsets', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT * FROM wheelsets WHERE user_id = ${c.get('userId')} ORDER BY created_at DESC`
  return c.json(rows)
})

app.post('/api/wheelsets', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    INSERT INTO wheelsets (id, user_id, serial_number, wheel_type, brand, model, rim_type, current_bike_id, notes, photo_url)
    VALUES (gen_random_uuid(), ${c.get('userId')}, ${body.serial_number ?? null}, ${body.wheel_type ?? null},
            ${body.brand ?? null}, ${body.model ?? null}, ${body.rim_type ?? null},
            ${body.current_bike_id ?? null}, ${body.notes ?? null}, ${body.photo_url ?? null})
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Failed to create wheelset' }, 500)
  return c.json(rows[0], 201)
})

app.get('/api/wheelsets/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`SELECT * FROM wheelsets WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.put('/api/wheelsets/:id', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    UPDATE wheelsets SET
      serial_number = ${body.serial_number ?? null}, wheel_type = ${body.wheel_type ?? null},
      brand = ${body.brand ?? null}, model = ${body.model ?? null},
      rim_type = ${body.rim_type ?? null}, current_bike_id = ${body.current_bike_id ?? null},
      notes = ${body.notes ?? null}, photo_url = ${body.photo_url ?? null},
      updated_at = NOW()
    WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.delete('/api/wheelsets/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  await sql`DELETE FROM wheelsets WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  return c.json({ ok: true })
})

// --- Maintenance logs ---

app.get('/api/maintenance', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    SELECT * FROM maintenance_logs
    WHERE user_id = ${c.get('userId')}
    ORDER BY date DESC, created_at DESC`
  return c.json(rows)
})

app.post('/api/maintenance', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    INSERT INTO maintenance_logs
      (id, user_id, date, description, maintenance_type, bike_id, wheelset_id,
       performed_by, cost, materials_used, next_service_date, next_service_notes, photo_url)
    VALUES (gen_random_uuid(), ${c.get('userId')}, ${body.date}, ${body.description},
            ${body.maintenance_type}, ${body.bike_id}, ${body.wheelset_id ?? null},
            ${body.performed_by}, ${body.cost ?? null}, ${body.materials_used ?? null},
            ${body.next_service_date ?? null}, ${body.next_service_notes ?? null}, ${body.photo_url ?? null})
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Failed to create maintenance log' }, 500)
  return c.json(rows[0], 201)
})

app.get('/api/maintenance/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    SELECT * FROM maintenance_logs
    WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.put('/api/maintenance/:id', authMiddleware, async (c) => {
  const body = await c.req.json()
  const sql = neon(c.env.DATABASE_URL)
  const rows = await sql`
    UPDATE maintenance_logs SET
      date = ${body.date}, description = ${body.description},
      maintenance_type = ${body.maintenance_type}, bike_id = ${body.bike_id},
      wheelset_id = ${body.wheelset_id ?? null}, performed_by = ${body.performed_by},
      cost = ${body.cost ?? null}, materials_used = ${body.materials_used ?? null},
      next_service_date = ${body.next_service_date ?? null},
      next_service_notes = ${body.next_service_notes ?? null},
      photo_url = ${body.photo_url ?? null}, updated_at = NOW()
    WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}
    RETURNING *`
  if (!rows[0]) return c.json({ error: 'Not found' }, 404)
  return c.json(rows[0])
})

app.delete('/api/maintenance/:id', authMiddleware, async (c) => {
  const sql = neon(c.env.DATABASE_URL)
  await sql`DELETE FROM maintenance_logs WHERE id = ${c.req.param('id')} AND user_id = ${c.get('userId')}`
  return c.json({ ok: true })
})

// Pages passes (context) with context.request — not (request, env, ctx).
// Passing app.fetch directly breaks Hono (request.url is undefined → indexOf error).
export const onRequest = (context: {
  request: Request
  env: Env
  waitUntil: (promise: Promise<unknown>) => void
  passThroughOnException: () => void
  props: Record<string, unknown>
}) => app.fetch(context.request, context.env, context)
