'use server'

import { redirect } from 'next/navigation'

export async function selectInstance(instanceId: string) {
  redirect(`/panel/stats?instance=${instanceId}`)
}
