import { SignJWT, jwtVerify } from 'jose'

export const SESSION_COOKIE_NAME = 'mc_session'
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7 // 7 days

export interface SessionPayload {
  sub: string
  role: 'ADMIN' | 'CLIENT'
  name: string
  email: string
  clientAccountId: string | null
}

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error('AUTH_SECRET is not set')
  return new TextEncoder().encode(secret)
}

export async function signSessionToken(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecret())
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}
