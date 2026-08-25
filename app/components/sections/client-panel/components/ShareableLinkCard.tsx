'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check, Copy, QrCode } from 'lucide-react'
import type { Instance } from '../types'

interface ShareableLinkCardProps {
  instance: Instance
}

export function ShareableLinkCard({ instance }: ShareableLinkCardProps) {
  const [copied, setCopied] = useState(false)
  const [qrFailed, setQrFailed] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(instance.shareableLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // clipboard unavailable — link remains selectable in the input
    }
  }

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
        Shareable link
      </h2>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900">
          {qrFailed ? (
            <QrCode className="h-8 w-8 text-stone-400 dark:text-stone-500" strokeWidth={1.5} />
          ) : (
            <Image
              src={instance.qrCodeUrl}
              alt={`QR code to join ${instance.name}`}
              width={96}
              height={96}
              className="h-full w-full object-contain"
              onError={() => setQrFailed(true)}
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="mb-2 text-sm text-stone-500 dark:text-stone-400">
            Visitors scan the QR code or open this link to join the session.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={instance.shareableLink}
              onFocus={(e) => e.target.select()}
              className="w-full truncate rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-zinc-700 focus:border-zinc-400 focus:outline-none dark:border-stone-800 dark:bg-stone-900 dark:text-zinc-300"
              style={{ fontFamily: 'IBM Plex Mono, monospace' }}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
