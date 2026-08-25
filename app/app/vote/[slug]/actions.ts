'use server'

import { randomUUID } from 'crypto'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import { VoteChoice as PrismaVoteChoice } from '@/generated/prisma/enums'

const SESSION_DURATION_MS = 4 * 60 * 60 * 1000 // 4 hours

function cookieNameFor(instanceId: string) {
  return `mc_vote_${instanceId}`
}

type JoinSessionResult = {
  expiresAt: string
  currentTrack: {
    id: string
    title: string
    artist: string
    albumArtUrl: string
    genre: string
    bpm: number
    energyScore: number
  } | null
  voteTally: { likes: number; dislikes: number }
  myVote: 'like' | 'dislike' | null
}

export async function joinSession(instanceId: string): Promise<JoinSessionResult> {
  const cookieStore = await cookies()
  const cookieName = cookieNameFor(instanceId)
  const existingToken = cookieStore.get(cookieName)?.value

  let session = existingToken
    ? await db.session.findUnique({ where: { cookieToken: existingToken } })
    : null

  const now = new Date()
  const isReusable =
    !!session &&
    session.instanceId === instanceId &&
    session.status === 'ACTIVE' &&
    session.expiresAt.getTime() > now.getTime()

  if (!isReusable) {
    session = await db.session.create({
      data: {
        instanceId,
        cookieToken: randomUUID(),
        status: 'ACTIVE',
        joinedAt: now,
        expiresAt: new Date(now.getTime() + SESSION_DURATION_MS),
      },
    })
  }

  const maxAge = Math.max(0, Math.floor((session!.expiresAt.getTime() - Date.now()) / 1000))
  cookieStore.set(cookieName, session!.cookieToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge,
  })

  const instance = await db.instance.findUnique({ where: { id: instanceId } })
  const currentTrackId = instance?.currentTrackId ?? null

  let currentTrack: JoinSessionResult['currentTrack'] = null
  let voteTally = { likes: 0, dislikes: 0 }
  let myVote: 'like' | 'dislike' | null = null

  if (currentTrackId) {
    const [track, trackStat, existingVote] = await Promise.all([
      db.track.findUnique({ where: { id: currentTrackId } }),
      db.trackStat.findUnique({
        where: { instanceId_trackId: { instanceId, trackId: currentTrackId } },
      }),
      db.vote.findUnique({
        where: { sessionId_trackId: { sessionId: session!.id, trackId: currentTrackId } },
      }),
    ])

    if (track) {
      currentTrack = {
        id: track.id,
        title: track.title,
        artist: track.artist,
        albumArtUrl: track.albumArtUrl,
        genre: track.genre,
        bpm: track.bpm,
        energyScore: track.energyScore,
      }
    }

    voteTally = { likes: trackStat?.likes ?? 0, dislikes: trackStat?.dislikes ?? 0 }
    myVote = existingVote ? (existingVote.choice === 'LIKE' ? 'like' : 'dislike') : null
  }

  return {
    expiresAt: session!.expiresAt.toISOString(),
    currentTrack,
    voteTally,
    myVote,
  }
}

export async function castVote(
  instanceId: string,
  trackId: string,
  choice: 'like' | 'dislike'
): Promise<{ likes: number; dislikes: number }> {
  const cookieStore = await cookies()
  const cookieName = cookieNameFor(instanceId)
  const token = cookieStore.get(cookieName)?.value

  if (!token) {
    throw new Error('No active voting session found for this venue.')
  }

  const session = await db.session.findUnique({ where: { cookieToken: token } })
  if (!session || session.instanceId !== instanceId) {
    throw new Error('No active voting session found for this venue.')
  }

  const newChoice: PrismaVoteChoice = choice === 'like' ? PrismaVoteChoice.LIKE : PrismaVoteChoice.DISLIKE
  const isLike = newChoice === PrismaVoteChoice.LIKE

  const trackStat = await db.$transaction(async (tx) => {
    const existingVote = await tx.vote.findUnique({
      where: { sessionId_trackId: { sessionId: session.id, trackId } },
    })

    if (existingVote && existingVote.choice === newChoice) {
      // Already voted this way — no-op, just return current tally (creating the row if missing).
      return tx.trackStat.upsert({
        where: { instanceId_trackId: { instanceId, trackId } },
        create: { instanceId, trackId, likes: 0, dislikes: 0 },
        update: {},
      })
    }

    if (existingVote) {
      // Switching vote: decrement old choice, increment new choice.
      await tx.vote.update({ where: { id: existingVote.id }, data: { choice: newChoice } })
      return tx.trackStat.upsert({
        where: { instanceId_trackId: { instanceId, trackId } },
        create: {
          instanceId,
          trackId,
          likes: isLike ? 1 : 0,
          dislikes: isLike ? 0 : 1,
        },
        update: isLike
          ? { likes: { increment: 1 }, dislikes: { decrement: 1 } }
          : { dislikes: { increment: 1 }, likes: { decrement: 1 } },
      })
    }

    // First vote on this track by this session.
    await tx.vote.create({
      data: { sessionId: session.id, instanceId, trackId, choice: newChoice },
    })
    return tx.trackStat.upsert({
      where: { instanceId_trackId: { instanceId, trackId } },
      create: {
        instanceId,
        trackId,
        likes: isLike ? 1 : 0,
        dislikes: isLike ? 0 : 1,
      },
      update: isLike ? { likes: { increment: 1 } } : { dislikes: { increment: 1 } },
    })
  })

  return { likes: trackStat.likes, dislikes: trackStat.dislikes }
}
