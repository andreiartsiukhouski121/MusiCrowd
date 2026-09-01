'use client'

import { useEffect, useState } from 'react'

interface DualRangeSliderProps {
  label: string
  min: number
  max: number
  step?: number
  valueMin: number
  valueMax: number
  unit?: string
  onChange?: (min: number, max: number) => void
}

const THUMB_CLASSES =
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-zinc-900 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-zinc-900 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-sm [&::-moz-range-track]:bg-transparent'

export function DualRangeSlider({ label, min, max, step = 1, valueMin, valueMax, unit = '', onChange }: DualRangeSliderProps) {
  const [localMin, setLocalMin] = useState(valueMin)
  const [localMax, setLocalMax] = useState(valueMax)

  useEffect(() => {
    setLocalMin(valueMin)
    setLocalMax(valueMax)
  }, [valueMin, valueMax])

  const range = max - min
  const minPercent = ((localMin - min) / range) * 100
  const maxPercent = ((localMax - min) / range) * 100

  const commit = (nextMin: number, nextMax: number) => {
    setLocalMin(nextMin)
    setLocalMax(nextMax)
    onChange?.(nextMin, nextMax)
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</span>
        <span className="text-sm text-stone-600 dark:text-stone-300" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
          {localMin}{unit} – {localMax}{unit}
        </span>
      </div>

      <div className="relative h-4">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-stone-200 dark:bg-stone-800" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-zinc-900 dark:bg-zinc-100"
          style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMin}
          onChange={(e) => commit(Math.min(Number(e.target.value), localMax - step), localMax)}
          aria-label={`${label} minimum`}
          className={`pointer-events-none absolute inset-0 w-full cursor-pointer appearance-none bg-transparent ${THUMB_CLASSES}`}
          style={{ zIndex: minPercent > 50 ? 3 : 1 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMax}
          onChange={(e) => commit(localMin, Math.max(Number(e.target.value), localMin + step))}
          aria-label={`${label} maximum`}
          className={`pointer-events-none absolute inset-0 w-full cursor-pointer appearance-none bg-transparent ${THUMB_CLASSES}`}
          style={{ zIndex: minPercent > 50 ? 1 : 3 }}
        />
      </div>

      <div className="mt-1.5 flex justify-between text-xs text-stone-400 dark:text-stone-500" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  )
}
