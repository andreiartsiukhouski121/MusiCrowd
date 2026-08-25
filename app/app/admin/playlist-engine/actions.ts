'use server'

import { redirect } from 'next/navigation'
import { requireSession } from '@/lib/auth'

export async function selectInstance(instanceId: string) {
  await requireSession('ADMIN')
  redirect(`/admin/playlist-engine/${instanceId}`)
}

export async function goBackToOverview() {
  await requireSession('ADMIN')
  redirect('/admin/playlist-engine')
}
