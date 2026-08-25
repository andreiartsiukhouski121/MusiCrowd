/**
 * Types for the Voting App section
 */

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

export interface Track {
  id: string
  title: string
  artist: string
  albumArtUrl: string
  genre: string
  bpm: number
  energyScore: number
}

/**
 * Props for the Join screen — venue branding shown while the geofence check runs.
 */
export interface JoinScreenProps {
  venue: Venue
}

/**
 * Props for the Voting screen — current track, live tally, and like/dislike buttons.
 */
export interface VotingScreenProps {
  venue: Venue
  track: Track
  voteTally: VoteTally
  myVote: VoteChoice | null
  /** Visitor taps like or dislike; tapping the opposite choice switches their vote. */
  onVote?: (choice: VoteChoice) => void
}

/**
 * Props for the Blocked screen — shown when the visitor is outside the venue's geofence.
 */
export interface BlockedScreenProps {
  venue: Venue
}

/**
 * Props for the Rejoin screen — shown when the session expires or the visitor leaves the geofence mid-session.
 */
export interface RejoinScreenProps {
  venue: Venue
  /** Visitor taps to re-check their location and rejoin the session. */
  onRejoin?: () => void
}
