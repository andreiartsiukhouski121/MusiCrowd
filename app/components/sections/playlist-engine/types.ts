/**
 * Types for the Playlist Engine section
 */

export type EngineStatus = 'active' | 'idle' | 'offline'

export type CatalogSyncStatus = 'synced' | 'syncing' | 'error'

export type StreamingProvider = 'spotify' | 'youtube_music'

export interface CatalogSync {
  provider: StreamingProvider
  status: CatalogSyncStatus
  lastSyncedAt: string
  trackCount: number
  /** Present only when status is 'error'. */
  errorMessage: string | null
}

export interface EngineInstance {
  id: string
  name: string
  clientName: string
  city: string
  engineStatus: EngineStatus
  queueSize: number
  catalogSync: CatalogSync
}

export interface ScoreBreakdown {
  /** Weight contributed by the current live voting session. */
  voteScore: number
  /** Weight contributed by the instance's rolling 3-month voting history. */
  historyScore: number
  /** Weight contributed by fit against the instance's playback rules. */
  ruleFitScore: number
}

export interface QueuedTrack {
  id: string
  title: string
  artist: string
  position: number
  isCurrent: boolean
  score: number
  scoreBreakdown: ScoreBreakdown
}

/**
 * Props for the Engine Overview — the list of instances with at-a-glance engine health.
 */
export interface EngineOverviewProps {
  instances: EngineInstance[]
  /** User clicks an instance row to open its engine detail view. */
  onSelectInstance?: (instanceId: string) => void
}

/**
 * Props for the Instance Engine Detail view — catalog sync health and live queue scoring for one instance.
 */
export interface InstanceEngineDetailProps {
  instance: EngineInstance
  queue: QueuedTrack[]
  /** User navigates back to the overview. */
  onBack?: () => void
}
