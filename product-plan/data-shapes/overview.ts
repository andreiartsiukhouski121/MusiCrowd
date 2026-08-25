// =============================================================================
// UI Data Shapes — Combined Reference
//
// These types define the data that UI components expect to receive as props.
// They are a frontend contract, not a database schema. How you model, store,
// and fetch this data is an implementation decision.
// =============================================================================

// -----------------------------------------------------------------------------
// From: sections/platform-admin
// -----------------------------------------------------------------------------

export type SubscriptionPlan = 'starter' | 'growth' | 'enterprise'
export type PaymentStatus = 'paid' | 'overdue' | 'failed'
export type AccountStatus = 'active' | 'suspended'
export type InstanceStatus = 'online' | 'offline'
export type InvoiceStatus = 'paid' | 'failed'
export type ActivityLeaderType = 'client' | 'instance'

export interface ClientAccount {
  id: string
  name: string
  contactEmail: string
  plan: SubscriptionPlan
  paymentStatus: PaymentStatus
  nextPaymentDate: string
  instanceCount: number
  accountStatus: AccountStatus
  createdAt: string
  notes: string
}

export interface PlatformAdminInstance {
  id: string
  name: string
  clientId: string
  clientName: string
  city: string
  status: InstanceStatus
  activeSessions: number
  lastActiveAt: string
}

export interface Invoice {
  id: string
  clientId?: string
  date: string
  amount: number
  status: InvoiceStatus
  plan: SubscriptionPlan
}

export interface PlatformMetrics {
  totalClients: number
  totalInstances: number
  activeSessionsNow: number
  votesLast30Days: number
  newClientsThisMonth: number
}

export interface ActivityLeader {
  id: string
  name: string
  type: ActivityLeaderType
  votes30d: number
}

export interface ActivityPoint {
  date: string
  votes: number
}

// -----------------------------------------------------------------------------
// From: sections/client-panel
// -----------------------------------------------------------------------------

export type AlertSeverity = 'info' | 'warning' | 'critical'
export type BlacklistEntryType = 'track' | 'artist'
export type StreamingProvider = 'spotify' | 'youtube_music'

export interface ClientPanelInstance {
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

export interface BillingInfo {
  plan: SubscriptionPlan
  paymentStatus: PaymentStatus
  nextPaymentDate: string
  paymentMethod: PaymentMethod
  invoices: Invoice[]
}

// -----------------------------------------------------------------------------
// From: sections/voting-app
// -----------------------------------------------------------------------------

export type SessionStatus = 'active' | 'expired'
export type VoteChoice = 'like' | 'dislike'

export interface Venue {
  id: string
  name: string
  city: string
}

export interface Session {
  id: string
  status: SessionStatus
  joinedAt: string
  expiresAt: string
}

export interface Geofence {
  insideRadius: boolean
  radiusMeters: number
}

export interface VoteTally {
  likes: number
  dislikes: number
}

export interface VotingAppTrack {
  id: string
  title: string
  artist: string
  albumArtUrl: string
  genre: string
  bpm: number
  energyScore: number
}

// -----------------------------------------------------------------------------
// From: sections/playlist-engine
// -----------------------------------------------------------------------------

export type EngineStatus = 'active' | 'idle' | 'offline'
export type CatalogSyncStatus = 'synced' | 'syncing' | 'error'

export interface CatalogSync {
  provider: StreamingProvider
  status: CatalogSyncStatus
  lastSyncedAt: string
  trackCount: number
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
  voteScore: number
  historyScore: number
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
