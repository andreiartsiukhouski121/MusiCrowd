import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { logout } from '@/lib/actions'
import { ShellChrome } from './_components/ShellChrome'

const NAV_ITEMS = [
  { label: 'Clients', href: '/admin/clients' },
  { label: 'Instances', href: '/admin/instances' },
  { label: 'Playlist Engine', href: '/admin/playlist-engine' },
  { label: 'Analytics', href: '/admin/analytics' },
  { label: 'Billing', href: '/admin/billing' },
  { label: 'Settings', href: '/admin/settings' },
]

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  return (
    <ShellChrome navItems={NAV_ITEMS} user={{ name: session.name }} logoutAction={logout}>
      {children}
    </ShellChrome>
  )
}
