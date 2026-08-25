'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { assertOwnsInstance } from '@/lib/client-panel'
import { db } from '@/lib/db'

export async function selectInstance(instanceId: string) {
  redirect(`/panel/dashboard?instance=${instanceId}`)
}

export async function dismissAlert(alertId: string) {
  const session = await requireSession('CLIENT')
  const alert = await db.alert.findUnique({ where: { id: alertId } })
  if (!alert) return
  await assertOwnsInstance(session.clientAccountId!, alert.instanceId)
  await db.alert.update({ where: { id: alertId }, data: { dismissed: true } })
  revalidatePath('/panel/dashboard')
}
