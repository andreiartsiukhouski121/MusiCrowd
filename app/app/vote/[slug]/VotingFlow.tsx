'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  JoinScreen,
  BlockedScreen,
  RejoinScreen,
  VotingScreen,
} from '@/components/sections/voting-app/components'
import type { Track, VoteChoice, VoteTally, Venue } from '@/components/sections/voting-app/types'
import { joinSession, castVote } from './actions'

const EARTH_RADIUS_METERS = 6371000
const EXPIRY_CHECK_INTERVAL_MS = 15000

/** Great-circle distance between two lat/lng points, in meters. */
function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_METERS * c
}

type Status = 'checking' | 'blocked' | 'voting' | 'rejoin'

interface VotingFlowProps {
  instanceId: string
  lat: number
  lng: number
  geofenceRadiusMeters: number
  venue: Venue
}

export function VotingFlow({ instanceId, lat, lng, geofenceRadiusMeters, venue }: VotingFlowProps) {
  const [status, setStatus] = useState<Status>(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return 'blocked'
    }
    return 'checking'
  })
  const [track, setTrack] = useState<Track | null>(null)
  const [voteTally, setVoteTally] = useState<VoteTally>({ likes: 0, dislikes: 0 })
  const [myVote, setMyVote] = useState<VoteChoice | null>(null)
  const [expiresAt, setExpiresAt] = useState<number | null>(null)

  const hasJoinedRef = useRef(false)

  const join = useCallback(
    async (opts?: { resetVote?: boolean }) => {
      try {
        const result = await joinSession(instanceId)
        setTrack(result.currentTrack)
        setVoteTally(result.voteTally)
        setMyVote(opts?.resetVote ? null : result.myVote)
        setExpiresAt(new Date(result.expiresAt).getTime())
        setStatus('voting')
      } catch (error) {
        console.error('Failed to join voting session', error)
        setStatus('blocked')
      }
    },
    [instanceId]
  )

  // Initial + ongoing geolocation watch: joins on first fix inside the geofence,
  // then keeps monitoring so we can bounce the visitor to the rejoin screen if
  // they wander outside the venue mid-session.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return
    }

    hasJoinedRef.current = false

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const distance = haversineMeters(
          position.coords.latitude,
          position.coords.longitude,
          lat,
          lng
        )
        const inside = distance <= geofenceRadiusMeters

        if (!hasJoinedRef.current) {
          hasJoinedRef.current = true
          if (inside) {
            void join()
          } else {
            setStatus('blocked')
          }
          return
        }

        if (!inside) {
          setStatus((current) => (current === 'voting' ? 'rejoin' : current))
        }
      },
      () => {
        if (!hasJoinedRef.current) {
          hasJoinedRef.current = true
          setStatus('blocked')
        }
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
    }
  }, [instanceId, lat, lng, geofenceRadiusMeters, join])

  // Session-expiry timer: while actively voting, periodically check whether the
  // session's expiresAt has passed and bounce to the rejoin screen if so.
  useEffect(() => {
    if (status !== 'voting' || expiresAt === null) return

    const interval = setInterval(() => {
      if (Date.now() >= expiresAt) {
        setStatus('rejoin')
      }
    }, EXPIRY_CHECK_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [status, expiresAt])

  const handleRejoin = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus('blocked')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const distance = haversineMeters(
          position.coords.latitude,
          position.coords.longitude,
          lat,
          lng
        )
        if (distance <= geofenceRadiusMeters) {
          void join({ resetVote: true })
        } else {
          setStatus('blocked')
        }
      },
      () => setStatus('blocked'),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    )
  }, [lat, lng, geofenceRadiusMeters, join])

  const handleVote = useCallback(
    async (choice: VoteChoice) => {
      if (!track) return
      setMyVote(choice)
      try {
        const tally = await castVote(instanceId, track.id, choice)
        setVoteTally(tally)
      } catch (error) {
        console.error('Failed to cast vote', error)
      }
    },
    [instanceId, track]
  )

  if (status === 'blocked') {
    return <BlockedScreen venue={venue} />
  }

  if (status === 'rejoin') {
    return <RejoinScreen venue={venue} onRejoin={handleRejoin} />
  }

  if (status === 'voting') {
    if (!track) {
      return (
        <div
          className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-6 py-10 text-center dark:bg-stone-950"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          <span className="mb-10 text-lg font-bold tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
            <span className="text-zinc-900 dark:text-zinc-50">Music</span>
            <span className="text-red-600 dark:text-red-500">Crawd</span>
          </span>
          <h1
            className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            You&apos;re in, {venue.name}
          </h1>
          <p className="mt-2 max-w-xs text-sm text-stone-500 dark:text-stone-400">
            Voting opens as soon as a track starts playing.
          </p>
        </div>
      )
    }

    return (
      <VotingScreen
        venue={venue}
        track={track}
        voteTally={voteTally}
        myVote={myVote}
        onVote={handleVote}
      />
    )
  }

  return <JoinScreen venue={venue} />
}
