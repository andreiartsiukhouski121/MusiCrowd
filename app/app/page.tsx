import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'

export default async function Home() {
  const session = await getSession()
  if (session?.role === 'ADMIN') redirect('/admin/clients')
  if (session?.role === 'CLIENT') redirect('/panel/dashboard')
  redirect('/login')
}
