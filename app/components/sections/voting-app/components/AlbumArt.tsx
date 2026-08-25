'use client'

import { Disc3 } from 'lucide-react'

interface AlbumArtProps {
  isLive: boolean
}

export function AlbumArt({ isLive }: AlbumArtProps) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 shadow-xl">
      <div className="absolute inset-0 flex items-center justify-center">
        <Disc3 className="h-20 w-20 text-white/20" strokeWidth={1} />
      </div>

      {isLive && (
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-xs font-medium text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          LIVE
        </span>
      )}
    </div>
  )
}
