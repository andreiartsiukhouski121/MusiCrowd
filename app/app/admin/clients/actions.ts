'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'

export async function viewClient(clientId: string) {
  await requireSession('ADMIN')
  redirect(`/admin/clients/${clientId}`)
}

export async function createClient(client: { name: string; contactEmail: string; plan: 'starter' | 'growth' | 'enterprise' }) {
  await requireSession('ADMIN')
  const nextPaymentDate = new Date()
  nextPaymentDate.setDate(nextPaymentDate.getDate() + 30)

  await db.clientAccount.create({
    data: {
      name: client.name,
      contactEmail: client.contactEmail,
      plan: client.plan.toUpperCase() as 'STARTER' | 'GROWTH' | 'ENTERPRISE',
      paymentStatus: 'PAID',
      accountStatus: 'ACTIVE',
      nextPaymentDate,
      notes: '',
    },
  })
  revalidatePath('/admin/clients')
}

export async function editClient(clientId: string, updates: { name?: string; contactEmail?: string }) {
  await requireSession('ADMIN')
  await db.clientAccount.update({
    where: { id: clientId },
    data: {
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.contactEmail !== undefined ? { contactEmail: updates.contactEmail } : {}),
    },
  })
  revalidatePath('/admin/clients')
}

export async function suspendClient(clientId: string) {
  await requireSession('ADMIN')
  await db.clientAccount.update({ where: { id: clientId }, data: { accountStatus: 'SUSPENDED' } })
  revalidatePath('/admin/clients')
  revalidatePath(`/admin/clients/${clientId}`)
}

export async function reactivateClient(clientId: string) {
  await requireSession('ADMIN')
  await db.clientAccount.update({ where: { id: clientId }, data: { accountStatus: 'ACTIVE' } })
  revalidatePath('/admin/clients')
  revalidatePath(`/admin/clients/${clientId}`)
}

export async function deleteClient(clientId: string) {
  await requireSession('ADMIN')
  await db.clientAccount.delete({ where: { id: clientId } })
  revalidatePath('/admin/clients')
}
