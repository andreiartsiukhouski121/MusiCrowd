'use server'

import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'

export async function changePlan(clientId: string, formData: FormData) {
  await requireSession('ADMIN')
  const plan = String(formData.get('plan') ?? '').toUpperCase()
  if (plan !== 'STARTER' && plan !== 'GROWTH' && plan !== 'ENTERPRISE') return

  await db.clientAccount.update({ where: { id: clientId }, data: { plan } })
  revalidatePath(`/admin/clients/${clientId}`)
  revalidatePath('/admin/clients')
}

export async function suspendForNonPayment(clientId: string) {
  await requireSession('ADMIN')
  await db.clientAccount.update({
    where: { id: clientId },
    data: { accountStatus: 'SUSPENDED', paymentStatus: 'OVERDUE' },
  })
  revalidatePath(`/admin/clients/${clientId}`)
  revalidatePath('/admin/clients')
}

export async function reactivateClient(clientId: string) {
  await requireSession('ADMIN')
  await db.clientAccount.update({ where: { id: clientId }, data: { accountStatus: 'ACTIVE' } })
  revalidatePath(`/admin/clients/${clientId}`)
  revalidatePath('/admin/clients')
}
