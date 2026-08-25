/**
 * Types for the Client Panel section
 */

export type InstanceStatus = 'online' | 'offline'

export type AlertSeverity = 'info' | 'warning' | 'critical'

export type BlacklistEntryType = 'track' | 'artist'

export type StreamingProvider = 'spotify' | 'youtube_music'

export type SubscriptionPlan = 'starter' | 'growth' | 'enterprise'

export type PaymentStatus = 'paid' | 'overdue' | 'failed'

export type InvoiceStatus = 'paid' | 'failed'

export interface Instance {
  id: string
  name: string
  city: string
  status: InstanceStatus
  activeSessions: number
  currentTrackId: string | null
  geofenceRadiusMeters: number
  shareableLink: string
  qrCodeUrl: string
}

export interface Alert {
  id: string
  severity: AlertSeverity
  message: string
  createdAt: string
}

export interface Track {
  id: string
  title: string
  artist: string
  genre: string
  bpm: number
  energyScore: number
  durationSeconds: number
}

export interface QueueTrack extends Track {
  position: number
}

export interface BlacklistEntry {
  id: string
  type: BlacklistEntryType
  name: string
  /** Only present for type: 'track' — the artist who performs it. */
  artist?: string
}

export interface PlaybackRule {
  instanceId: string
  allowedGenres: string[]
  bpmMin: number
  bpmMax: number
  energyMin: number
  energyMax: number
  geofenceRadiusMeters: number
  blacklist: BlacklistEntry[]
}

export interface VoteTrendPoint {
  date: string
  likes: number
  dislikes: number
}

export interface TopTrack {
  trackId: string
  title: string
  artist: string
  likes: number
  dislikes: number
}

export interface GenreBreakdownEntry {
  genre: string
  likePercentage: number
  totalVotes: number
}

export interface SessionVolumePoint {
  date: string
  sessions: number
}

export interface VotingStats {
  voteTrend: VoteTrendPoint[]
  topTracks: TopTrack[]
  bottomTracks: TopTrack[]
  genreBreakdown: GenreBreakdownEntry[]
  sessionVolume: SessionVolumePoint[]
}

export interface ConnectedCatalog {
  id: string
  name: string
  trackCount: number
}

export interface StreamingConnection {
  provider: StreamingProvider
  connected: boolean
  accountEmail: string
  connectedCatalogs: ConnectedCatalog[]
}

export interface PaymentMethod {
  brand: string
  last4: string
  expMonth: number
  expYear: number
}

export interface Invoice {
  id: string
  date: string
  amount: number
  status: InvoiceStatus
  plan: SubscriptionPlan
}

export interface BillingInfo {
  plan: SubscriptionPlan
  paymentStatus: PaymentStatus
  nextPaymentDate: string
  paymentMethod: PaymentMethod
  invoices: Invoice[]
}

/**
 * Props shared by every Client Panel view for switching between an account's instances.
 */
export interface InstanceSwitcherProps {
  instances: Instance[]
  selectedInstanceId: string
  /** User picks a different instance from the switcher. */
  onSelectInstance?: (instanceId: string) => void
}

/**
 * Props for the Dashboard view — instance status and alerts at a glance.
 */
export interface DashboardProps extends InstanceSwitcherProps {
  alerts: Alert[]
  currentTrack: Track | null
  /** User dismisses an alert/notice. */
  onDismissAlert?: (alertId: string) => void
}

/**
 * Props for the Now Playing / Queue view — view-only, engine-driven.
 */
export interface NowPlayingProps extends InstanceSwitcherProps {
  currentTrack: Track | null
  queue: QueueTrack[]
}

/**
 * Props for the Playback Rules view — genre, BPM/energy, blacklist, geofence radius.
 */
export interface PlaybackRulesProps extends InstanceSwitcherProps {
  playbackRule: PlaybackRule
  genreOptions: string[]
  /** User changes the allowed genre list. */
  onUpdateGenres?: (genres: string[]) => void
  /** User adjusts the BPM range sliders. */
  onUpdateBpmRange?: (bpmMin: number, bpmMax: number) => void
  /** User adjusts the energy range sliders. */
  onUpdateEnergyRange?: (energyMin: number, energyMax: number) => void
  /** User adjusts the geofence radius. */
  onUpdateGeofenceRadius?: (radiusMeters: number) => void
  /** User adds a track or artist to the blacklist. */
  onAddBlacklistEntry?: (entry: Pick<BlacklistEntry, 'type' | 'name' | 'artist'>) => void
  /** User removes an entry from the blacklist. */
  onRemoveBlacklistEntry?: (entryId: string) => void
}

/**
 * Props for the Voting Stats view — vote trend, top/bottom tracks, genre breakdown, session volume.
 */
export interface VotingStatsProps extends InstanceSwitcherProps {
  votingStats: VotingStats
}

/**
 * Props for the Settings view — instance details, streaming integration, and billing.
 */
export interface SettingsProps extends InstanceSwitcherProps {
  streamingConnection: StreamingConnection
  billing: BillingInfo
  /** User updates the instance's name. */
  onUpdateInstanceDetails?: (instanceId: string, updates: Partial<Pick<Instance, 'name'>>) => void
  /** User connects a streaming provider account. */
  onConnectStreaming?: (provider: StreamingProvider) => void
  /** User disconnects the streaming provider account. */
  onDisconnectStreaming?: () => void
  /** User changes which catalogs/playlists feed the engine. */
  onUpdateConnectedCatalogs?: (catalogIds: string[]) => void
  /** User changes their subscription plan. */
  onChangePlan?: (plan: SubscriptionPlan) => void
  /** User updates their payment method. */
  onUpdatePaymentMethod?: (method: PaymentMethod) => void
}
