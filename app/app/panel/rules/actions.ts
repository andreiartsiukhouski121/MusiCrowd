'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { assertOwnsInstance } from '@/lib/client-panel'
import { db } from '@/lib/db'

export async function selectInstance(instanceId: string) {
  redirect(`/panel/rules?instance=${instanceId}`)
}

export async function updateGenres(instanceId: string, genres: string[]) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.instance.update({ where: { id: instanceId }, data: { allowedGenres: JSON.stringify(genres) } })
  revalidatePath('/panel/rules')
}

export async function updateBpmRange(instanceId: string, bpmMin: number, bpmMax: number) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.instance.update({ where: { id: instanceId }, data: { bpmMin, bpmMax } })
  revalidatePath('/panel/rules')
}

export async function updateEnergyRange(instanceId: string, energyMin: number, energyMax: number) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.instance.update({ where: { id: instanceId }, data: { energyMin, energyMax } })
  revalidatePath('/panel/rules')
}

export async function updateGeofenceRadius(instanceId: string, radiusMeters: number) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.instance.update({ where: { id: instanceId }, data: { geofenceRadiusMeters: radiusMeters } })
  revalidatePath('/panel/rules')
}

export async function addBlacklistEntry(
  instanceId: string,
  entry: { type: 'track' | 'artist'; name: string; artist?: string }
) {
  const session = await requireSession('CLIENT')
  await assertOwnsInstance(session.clientAccountId!, instanceId)
  await db.blacklistEntry.create({
    data: {
      instanceId,
      type: entry.type.toUpperCase() as 'TRACK' | 'ARTIST',
      name: entry.name,
      artist: entry.artist,
    },
  })
  revalidatePath('/panel/rules')
}

export async function removeBlacklistEntry(entryId: string) {
  const session = await requireSession('CLIENT')
  const entry = await db.blacklistEntry.findUnique({ where: { id: entryId } })
  if (!entry) return
  await assertOwnsInstance(session.clientAccountId!, entry.instanceId)
  await db.blacklistEntry.delete({ where: { id: entryId } })
  revalidatePath('/panel/rules')
}
