'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { assertOwnsInstance } from '@/lib/client-panel'
import { db } from '@/lib/db'

export async function selectInstance(instanceId: string) {
  redirect(`/panel/settings?instance=${instanceId}`)
}

export async function updateInstanceDetails(instanceId: string, updates: { name?: string }) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  if (updates.name) {
    await db.instance.update({ where: { id: instanceId }, data: { name: updates.name } })
  }
  revalidatePath('/panel/settings')
}

export async function connectStreaming(instanceId: string, provider: 'spotify' | 'youtube_music') {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.catalogSync.upsert({
    where: { instanceId },
    create: {
      instanceId,
      provider: provider === 'spotify' ? 'SPOTIFY' : 'YOUTUBE_MUSIC',
      status: 'SYNCING',
      trackCount: 0,
      connected: true,
      accountEmail: session.email,
    },
    update: {
      provider: provider === 'spotify' ? 'SPOTIFY' : 'YOUTUBE_MUSIC',
      status: 'SYNCING',
      connected: true,
      errorMessage: null,
      accountEmail: session.email,
    },
  })
  revalidatePath('/panel/settings')
}

export async function disconnectStreaming(instanceId: string) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.catalogSync.updateMany({ where: { instanceId }, data: { connected: false } })
  revalidatePath('/panel/settings')
}

export async function updateConnectedCatalogs(instanceId: string, catalogIds: string[]) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.connectedCatalog.deleteMany({ where: { instanceId, id: { notIn: catalogIds } } })
  revalidatePath('/panel/settings')
}

export async function changePlan(plan: 'starter' | 'growth' | 'enterprise') {
  const session = await requireSession('CLIENT')
  await db.clientAccount.update({
    where: { id: session.clientAccountId! },
    data: { plan: plan.toUpperCase() as 'STARTER' | 'GROWTH' | 'ENTERPRISE' },
  })
  revalidatePath('/panel/settings')
}

export async function updatePaymentMethod(method: { brand: string; last4: string; expMonth: number; expYear: number }) {
  const session = await requireSession('CLIENT')
  await db.paymentMethod.upsert({
    where: { clientId: session.clientAccountId! },
    create: { clientId: session.clientAccountId!, ...method },
    update: method,
  })
  revalidatePath('/panel/settings')
}
