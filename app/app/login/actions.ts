'use server'

import { redirect } from 'next/navigation'
import { authenticate, createSessionCookie } from '@/lib/auth'

export async function login(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const next = String(formData.get('next') ?? '')

  const user = await authenticate(email, password)
  if (!user) {
    redirect(`/login?error=1${next ? `&next=${encodeURIComponent(next)}` : ''}`)
  }

  await createSessionCookie({
    sub: user.id,
    role: user.role as 'ADMIN' | 'CLIENT',
    name: user.name,
    email: user.email,
    clientAccountId: user.clientAccountId,
  })

  if (next && (next.startsWith('/admin') || next.startsWith('/panel'))) {
    redirect(next)
  }
  redirect(user.role === 'ADMIN' ? '/admin/clients' : '/panel/dashboard')
}
