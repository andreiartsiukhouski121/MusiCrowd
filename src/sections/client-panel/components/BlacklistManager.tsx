import { useState } from 'react'
import { Search, X } from 'lucide-react'
import type { BlacklistEntry, BlacklistEntryType } from '@/../product/sections/client-panel/types'

interface BlacklistManagerProps {
  entries: BlacklistEntry[]
  onAdd?: (entry: Pick<BlacklistEntry, 'type' | 'name' | 'artist'>) => void
  onRemove?: (entryId: string) => void
}

export function BlacklistManager({ entries, onAdd, onRemove }: BlacklistManagerProps) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<BlacklistEntryType>('track')
  const [name, setName] = useState('')
  const [artist, setArtist] = useState('')

  const filtered = entries.filter((entry) =>
    `${entry.name} ${entry.artist ?? ''}`.toLowerCase().includes(query.toLowerCase())
  )

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd?.({ type, name: name.trim(), artist: type === 'track' && artist.trim() ? artist.trim() : undefined })
    setName('')
    setArtist('')
  }

  return (
    <div>
      {/* Add entry */}
      <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
        <div className="mb-3 flex gap-1.5">
          {(['track', 'artist'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setType(option)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                type === option
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === 'track' ? 'Track title' : 'Artist name'}
            className="w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-stone-400 focus:border-zinc-400 focus:outline-none dark:border-stone-800 dark:bg-stone-950 dark:text-zinc-100 dark:placeholder:text-stone-500 sm:flex-1"
          />
          {type === 'track' && (
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist (optional)"
              className="w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-stone-400 focus:border-zinc-400 focus:outline-none dark:border-stone-800 dark:bg-stone-950 dark:text-zinc-100 dark:placeholder:text-stone-500 sm:flex-1"
            />
          )}
          <button
            type="button"
            onClick={handleAdd}
            disabled={!name.trim()}
            className="shrink-0 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Add to blacklist
          </button>
        </div>
      </div>

      {/* Search */}
      {entries.length > 0 && (
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" strokeWidth={1.75} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blacklist..."
            className="w-full rounded-md border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-stone-400 focus:border-zinc-400 focus:outline-none dark:border-stone-800 dark:bg-stone-950 dark:text-zinc-100 dark:placeholder:text-stone-500"
          />
        </div>
      )}

      {/* List */}
      <div className="mt-3">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 px-6 py-10 text-center dark:border-stone-700">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No blacklisted tracks or artists</p>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Add a track or artist above to exclude it from recommendations.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500 dark:text-stone-400">No matches for &quot;{query}&quot;.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 border-b border-stone-100 bg-white px-4 py-3 last:border-b-0 dark:border-stone-900 dark:bg-stone-950"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{entry.name}</p>
                  <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                    {entry.type === 'track' ? entry.artist ?? 'Track' : 'Artist'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove?.(entry.id)}
                  aria-label={`Remove ${entry.name} from blacklist`}
                  className="shrink-0 rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-red-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-red-500"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
