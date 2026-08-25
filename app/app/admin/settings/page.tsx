import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { updatePlatformSettings } from './actions'

export default async function SettingsPage() {
  const session = await requireSession('ADMIN')

  const settings = await db.platformSettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {},
  })

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="mb-6">
        <h1
          className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          Settings
        </h1>
        <div className="mt-2 h-0.5 w-10 bg-red-600" />
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          Signed in as {session.email} · Platform-wide defaults applied to new instances
        </p>
      </div>

      <form
        action={updatePlatformSettings}
        className="space-y-5 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
      >
        <div>
          <label htmlFor="adminName" className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Admin name
          </label>
          <input
            id="adminName"
            name="adminName"
            type="text"
            defaultValue={settings.adminName}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
          />
        </div>

        <div>
          <label
            htmlFor="defaultGeofenceRadiusMeters"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Default geofence radius (meters)
          </label>
          <input
            id="defaultGeofenceRadiusMeters"
            name="defaultGeofenceRadiusMeters"
            type="number"
            min={1}
            defaultValue={settings.defaultGeofenceRadiusMeters}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
            style={{ fontFamily: 'IBM Plex Mono, monospace' }}
          />
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Applied to new instances by default. Individual venues can override this in Playback Rules.
          </p>
        </div>

        <div>
          <label
            htmlFor="defaultSessionDurationHours"
            className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Default session duration (hours)
          </label>
          <input
            id="defaultSessionDurationHours"
            name="defaultSessionDurationHours"
            type="number"
            min={1}
            defaultValue={settings.defaultSessionDurationHours}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-stone-700 dark:bg-stone-950 dark:text-zinc-100"
            style={{ fontFamily: 'IBM Plex Mono, monospace' }}
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500"
          >
            Save settings
          </button>
        </div>
      </form>
    </div>
  )
}
