import { useEffect, useState } from 'react'
import { Radar } from 'lucide-react'
import { InstanceSwitcher } from './InstanceSwitcher'
import { DualRangeSlider } from './DualRangeSlider'
import { BlacklistManager } from './BlacklistManager'
import type { BlacklistEntry, PlaybackRulesProps } from '@/../product/sections/client-panel/types'

export function PlaybackRules({
  instances,
  selectedInstanceId,
  playbackRule,
  genreOptions,
  onSelectInstance,
  onUpdateGenres,
  onUpdateBpmRange,
  onUpdateEnergyRange,
  onUpdateGeofenceRadius,
  onAddBlacklistEntry,
  onRemoveBlacklistEntry,
}: PlaybackRulesProps) {
  const selectedInstance = instances.find((instance) => instance.id === selectedInstanceId) ?? instances[0]

  const [genres, setGenres] = useState(playbackRule.allowedGenres)
  const [geofenceRadius, setGeofenceRadius] = useState(playbackRule.geofenceRadiusMeters)
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>(playbackRule.blacklist)

  useEffect(() => {
    setGenres(playbackRule.allowedGenres)
    setGeofenceRadius(playbackRule.geofenceRadiusMeters)
    setBlacklist(playbackRule.blacklist)
  }, [playbackRule])

  const toggleGenre = (genre: string) => {
    const next = genres.includes(genre) ? genres.filter((g) => g !== genre) : [...genres, genre]
    setGenres(next)
    onUpdateGenres?.(next)
  }

  const handleAddBlacklistEntry = (entry: Pick<BlacklistEntry, 'type' | 'name' | 'artist'>) => {
    setBlacklist((current) => [...current, { id: `bl-${current.length}-${entry.name}`, ...entry }])
    onAddBlacklistEntry?.(entry)
  }

  const handleRemoveBlacklistEntry = (entryId: string) => {
    setBlacklist((current) => current.filter((entry) => entry.id !== entryId))
    onRemoveBlacklistEntry?.(entryId)
  }

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Playback Rules
          </h1>
          <div className="mt-2 h-0.5 w-10 bg-red-600" />
        </div>

        {instances.length > 1 && selectedInstance && (
          <InstanceSwitcher
            instances={instances}
            selectedInstanceId={selectedInstance.id}
            onSelectInstance={onSelectInstance}
          />
        )}
      </div>

      <div className="space-y-6">
        {/* Genres */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Allowed genres
          </h2>
          <div className="flex flex-wrap gap-2">
            {genreOptions.map((genre) => {
              const active = genres.includes(genre)
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400 dark:hover:border-stone-700'
                  }`}
                >
                  {genre}
                </button>
              )
            })}
          </div>
        </section>

        {/* BPM / Energy */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="mb-5 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Tempo &amp; energy
          </h2>
          <div className="space-y-6">
            <DualRangeSlider
              label="BPM range"
              min={60}
              max={180}
              valueMin={playbackRule.bpmMin}
              valueMax={playbackRule.bpmMax}
              onChange={(bpmMin, bpmMax) => onUpdateBpmRange?.(bpmMin, bpmMax)}
            />
            <DualRangeSlider
              label="Energy range"
              min={0}
              max={100}
              unit="%"
              valueMin={playbackRule.energyMin}
              valueMax={playbackRule.energyMax}
              onChange={(energyMin, energyMax) => onUpdateEnergyRange?.(energyMin, energyMax)}
            />
          </div>
        </section>

        {/* Geofence */}
        <section className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
              <Radar className="h-3.5 w-3.5" strokeWidth={1.75} />
              Geofence radius
            </h2>
            <span
              className="text-sm text-stone-600 dark:text-stone-300"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {geofenceRadius}m
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={300}
            step={10}
            value={geofenceRadius}
            onChange={(e) => {
              const next = Number(e.target.value)
              setGeofenceRadius(next)
              onUpdateGeofenceRadius?.(next)
            }}
            aria-label="Geofence radius"
            className="w-full cursor-pointer accent-zinc-900 dark:accent-zinc-100"
          />
          <div
            className="mt-1.5 flex justify-between text-xs text-stone-400 dark:text-stone-500"
            style={{ fontFamily: 'IBM Plex Mono, monospace' }}
          >
            <span>20m</span>
            <span>300m</span>
          </div>
        </section>

        {/* Blacklist */}
        <section>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Blacklist
          </h2>
          <BlacklistManager entries={blacklist} onAdd={handleAddBlacklistEntry} onRemove={handleRemoveBlacklistEntry} />
        </section>
      </div>
    </div>
  )
}
