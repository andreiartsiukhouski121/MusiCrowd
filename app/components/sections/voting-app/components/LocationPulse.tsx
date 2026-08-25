'use client'

import { MapPin } from 'lucide-react'

export function LocationPulse() {
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-600/20" />
      <span
        className="absolute inline-flex h-16 w-16 animate-ping rounded-full bg-red-600/20"
        style={{ animationDelay: '0.3s' }}
      />
      <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white">
        <MapPin className="h-5 w-5" strokeWidth={2} />
      </span>
    </div>
  )
}
