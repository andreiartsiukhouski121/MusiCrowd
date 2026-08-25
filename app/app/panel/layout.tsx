import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { logout } from '@/lib/actions'
import { ShellChrome } from './_components/ShellChrome'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/panel/dashboard' },
  { label: 'Now Playing / Queue', href: '/panel/queue' },
  { label: 'Playback Rules', href: '/panel/rules' },
  { label: 'Voting Stats', href: '/panel/stats' },
  { label: 'Settings', href: '/panel/settings' },
]

export default async function PanelLayout({ children }: LayoutProps<'/panel'>) {
  const session = await getSession()
  if (!session || session.role !== 'CLIENT') redirect('/login')

  return (
    <ShellChrome navItems={NAV_ITEMS} user={{ name: session.name }} logoutAction={logout}>
      {children}
    </ShellChrome>
  )
}
