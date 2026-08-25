import { useState } from 'react'
import type { SessionVolumePoint } from '@/../product/sections/client-panel/types'

interface SessionVolumeChartProps {
  data: SessionVolumePoint[]
}

const WIDTH = 640
const HEIGHT = 180
const MARGIN = { top: 10, right: 8, bottom: 24, left: 40 }
const CHART_W = WIDTH - MARGIN.left - MARGIN.right
const CHART_H = HEIGHT - MARGIN.top - MARGIN.bottom
const MAX_BAR_WIDTH = 24

function niceMax(value: number) {
  if (value <= 0) return 100
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / magnitude) * magnitude
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function SessionVolumeChart({ data }: SessionVolumeChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  if (data.length === 0) return null

  const maxValue = niceMax(Math.max(...data.map((d) => d.sessions)))
  const slotWidth = CHART_W / data.length
  const barWidth = Math.min(MAX_BAR_WIDTH, slotWidth * 0.6)
  const yAt = (value: number) => MARGIN.top + CHART_H - (value / maxValue) * CHART_H
  const yTicks = [0, 0.5, 1].map((fraction) => Math.round(maxValue * fraction))
  const xLabelIndices = [0, Math.floor((data.length - 1) / 2), data.length - 1]

  const hovered = hoverIndex !== null ? data[hoverIndex] : null

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Session volume over the last two weeks">
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={WIDTH - MARGIN.right}
              y1={yAt(tick)}
              y2={yAt(tick)}
              className="stroke-stone-200 dark:stroke-stone-800"
              strokeWidth={1}
            />
            <text
              x={MARGIN.left - 8}
              y={yAt(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-stone-400 dark:fill-stone-500"
              style={{ fontSize: 9, fontFamily: 'IBM Plex Mono, monospace' }}
            >
              {tick.toLocaleString()}
            </text>
          </g>
        ))}

        {xLabelIndices.map((i) => (
          <text
            key={i}
            x={MARGIN.left + i * slotWidth + slotWidth / 2}
            y={HEIGHT - 6}
            textAnchor="middle"
            className="fill-stone-400 dark:fill-stone-500"
            style={{ fontSize: 9 }}
          >
            {formatShortDate(data[i].date)}
          </text>
        ))}

        {data.map((d, i) => {
          const x = MARGIN.left + i * slotWidth + (slotWidth - barWidth) / 2
          const y = yAt(d.sessions)
          const h = MARGIN.top + CHART_H - y
          const isHovered = hoverIndex === i
          return (
            <rect
              key={d.date}
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(h, 1)}
              rx={4}
              className={isHovered ? 'fill-[#1c5cab] dark:fill-[#5598e7]' : 'fill-[#2a78d6] dark:fill-[#3987e5]'}
              onMouseEnter={() => setHoverIndex(i)}
              onMouseLeave={() => setHoverIndex(null)}
              onFocus={() => setHoverIndex(i)}
              onBlur={() => setHoverIndex(null)}
              tabIndex={0}
              role="img"
              aria-label={`${formatShortDate(d.date)}: ${d.sessions.toLocaleString()} sessions`}
            />
          )
        })}
      </svg>

      {hovered && hoverIndex !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md border border-stone-200 bg-white px-3 py-2 text-xs shadow-md dark:border-stone-700 dark:bg-stone-900"
          style={{ left: `${Math.min(90, Math.max(10, ((hoverIndex + 0.5) / data.length) * 100))}%` }}
        >
          <p className="mb-1 text-stone-500 dark:text-stone-400">{formatShortDate(hovered.date)}</p>
          <p className="font-semibold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
            {hovered.sessions.toLocaleString()} sessions
          </p>
        </div>
      )}

      <table className="sr-only">
        <caption>Session volume over the last two weeks</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Sessions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{formatShortDate(d.date)}</td>
              <td>{d.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
