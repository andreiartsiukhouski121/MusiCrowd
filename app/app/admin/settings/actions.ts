'use server'

import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'

export async function updatePlatformSettings(formData: FormData) {
  await requireSession('ADMIN')

  const adminName = String(formData.get('adminName') ?? '').trim()
  const defaultGeofenceRadiusMeters = Number(formData.get('defaultGeofenceRadiusMeters') ?? 100)
  const defaultSessionDurationHours = Number(formData.get('defaultSessionDurationHours') ?? 4)

  await db.platformSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      adminName: adminName || 'Demo Admin',
      defaultGeofenceRadiusMeters,
      defaultSessionDurationHours,
    },
    update: {
      adminName: adminName || 'Demo Admin',
      defaultGeofenceRadiusMeters,
      defaultSessionDurationHours,
    },
  })

  revalidatePath('/admin/settings')
}
