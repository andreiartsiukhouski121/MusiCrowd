import { AppShell } from './components/AppShell'
import type { NavigationItem } from './components/MainNav'

const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', href: '/dashboard', isActive: true },
  { label: 'Now Playing / Queue', href: '/queue' },
  { label: 'Playback Rules', href: '/rules' },
  { label: 'Voting Stats', href: '/stats' },
  { label: 'Settings', href: '/settings' },
]

const user = {
  name: 'Alex Morgan',
  avatarUrl: undefined,
}

export default function ShellPreview() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&display=swap"
      />
      <AppShell
        navigationItems={navigationItems}
        user={user}
        onNavigate={(href) => console.log('Navigate to:', href)}
        onLogout={() => console.log('Logout')}
      >
        <div className="p-8">
          <h1
            className="mb-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Dashboard
          </h1>
          <p className="text-stone-600 dark:text-stone-400" style={{ fontFamily: 'Inter, sans-serif' }}>
            Section content will render here.
          </p>
        </div>
      </AppShell>
    </>
  )
}
