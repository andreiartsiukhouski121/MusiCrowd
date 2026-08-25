import { login } from './actions'

export default async function LoginPage(props: PageProps<'/login'>) {
  const searchParams = await props.searchParams
  const hasError = searchParams.error === '1'
  const next = typeof searchParams.next === 'string' ? searchParams.next : ''

  return (
    <div
      className="flex min-h-screen flex-1 items-center justify-center bg-stone-50 p-4 dark:bg-stone-950"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-6 text-center">
          <span
            className="text-2xl font-bold tracking-tight"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-zinc-900 dark:text-zinc-50">Music</span>
            <span className="text-red-600 dark:text-red-500">Crawd</span>
          </span>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Sign in to continue</p>
        </div>

        <form action={login} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
              placeholder="••••••••"
            />
          </div>

          {hasError && (
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              Invalid email or password.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
          >
            Sign in
          </button>
        </form>

        <div className="mt-6 space-y-1 border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400">
          <p className="font-medium text-stone-600 dark:text-stone-300">Demo accounts</p>
          <p>Platform admin: admin@musiccrawd.app / admin123</p>
          <p>Venue owner: owner@pulsefitness.com / client123</p>
        </div>
      </div>
    </div>
  )
}
