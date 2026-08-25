import { Radio } from 'lucide-react'

export function NoInstancesEmptyState() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-center p-4 py-24 text-center sm:p-6 lg:p-8">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800">
        <Radio className="h-5 w-5 text-zinc-400" strokeWidth={1.5} />
      </div>
      <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">No instances yet</p>
      <p className="max-w-xs text-sm text-stone-500 dark:text-stone-400">
        Your platform admin hasn&rsquo;t set up a venue instance for this account yet.
      </p>
    </div>
  )
}
