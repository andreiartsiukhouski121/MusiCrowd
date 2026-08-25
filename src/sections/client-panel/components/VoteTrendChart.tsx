import { useRef, useState } from 'react'
import type { VoteTrendPoint } from '@/../product/sections/client-panel/types'

interface VoteTrendChartProps {
  data: VoteTrendPoint[]
}

const WIDTH = 640
const HEIGHT = 220
const MARGIN = { top: 12, right: 8, bottom: 26, left: 40 }
const CHART_W = WIDTH - MARGIN.left - MARGIN.right
const CHART_H = HEIGHT - MARGIN.top - MARGIN.bottom

function niceMax(value: number) {
  if (value <= 0) return 100
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / magnitude) * magnitude
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function VoteTrendChart({ data }: VoteTrendChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  if (data.length === 0) return null

  const maxValue = niceMax(Math.max(...data.map((d) => Math.max(d.likes, d.dislikes))))
  const xAt = (i: number) => MARGIN.left + (i / (data.length - 1)) * CHART_W
  const yAt = (value: number) => MARGIN.top + CHART_H - (value / maxValue) * CHART_H

  const likesPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.likes)}`).join(' ')
  const dislikesPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.dislikes)}`).join(' ')

  const yTicks = [0, 0.5, 1].map((fraction) => Math.round(maxValue * fraction))
  const xLabelIndices = [0, Math.floor((data.length - 1) / 2), data.length - 1]

  const updateHoverFromClientX = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const fraction = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const index = Math.round(fraction * (data.length - 1))
    setHoverIndex(index)
  }

  const hovered = hoverIndex !== null ? data[hoverIndex] : null
  const tooltipPct = hoverIndex !== null ? (hoverIndex / (data.length - 1)) * 100 : 0
  const tooltipLeft = Math.min(88, Math.max(12, tooltipPct))

  return (
    <div className="relative">
      {/* Legend */}
      <div className="mb-3 flex items-center gap-4 text-xs text-stone-600 dark:text-stone-400">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full bg-[#2a78d6] dark:bg-[#3987e5]" />
          Likes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full bg-[#e34948] dark:bg-[#e66767]" />
          Dislikes
        </span>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full touch-none"
          role="img"
          aria-label="Vote trend over the last two weeks"
          onMouseMove={(e) => updateHoverFromClientX(e.clientX)}
          onMouseLeave={() => setHoverIndex(null)}
          onTouchMove={(e) => e.touches[0] && updateHoverFromClientX(e.touches[0].clientX)}
          onTouchEnd={() => setHoverIndex(null)}
        >
          {/* Gridlines */}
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

          {/* X labels */}
          {xLabelIndices.map((i) => (
            <text
              key={i}
              x={xAt(i)}
              y={HEIGHT - 8}
              textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
              className="fill-stone-400 dark:fill-stone-500"
              style={{ fontSize: 9 }}
            >
              {formatShortDate(data[i].date)}
            </text>
          ))}

          {/* Crosshair */}
          {hoverIndex !== null && (
            <line
              x1={xAt(hoverIndex)}
              x2={xAt(hoverIndex)}
              y1={MARGIN.top}
              y2={MARGIN.top + CHART_H}
              className="stroke-stone-300 dark:stroke-stone-700"
              strokeWidth={1}
            />
          )}

          {/* Lines */}
          <path d={dislikesPath} fill="none" className="stroke-[#e34948] dark:stroke-[#e66767]" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <path d={likesPath} fill="none" className="stroke-[#2a78d6] dark:stroke-[#3987e5]" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* End markers */}
          <circle cx={xAt(data.length - 1)} cy={yAt(data[data.length - 1].dislikes)} r={4} className="fill-[#e34948] dark:fill-[#e66767] stroke-white dark:stroke-stone-950" strokeWidth={2} />
          <circle cx={xAt(data.length - 1)} cy={yAt(data[data.length - 1].likes)} r={4} className="fill-[#2a78d6] dark:fill-[#3987e5] stroke-white dark:stroke-stone-950" strokeWidth={2} />

          {/* Hover marker */}
          {hovered && (
            <>
              <circle cx={xAt(hoverIndex!)} cy={yAt(hovered.likes)} r={4} className="fill-[#2a78d6] dark:fill-[#3987e5] stroke-white dark:stroke-stone-950" strokeWidth={2} />
              <circle cx={xAt(hoverIndex!)} cy={yAt(hovered.dislikes)} r={4} className="fill-[#e34948] dark:fill-[#e66767] stroke-white dark:stroke-stone-950" strokeWidth={2} />
            </>
          )}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md border border-stone-200 bg-white px-3 py-2 text-xs shadow-md dark:border-stone-700 dark:bg-stone-900"
            style={{ left: `${tooltipLeft}%` }}
          >
            <p className="mb-1.5 text-stone-500 dark:text-stone-400">{formatShortDate(hovered.date)}</p>
            <p className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
                <span className="h-0.5 w-2.5 rounded-full bg-[#2a78d6] dark:bg-[#3987e5]" />
                Likes
              </span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
                {hovered.likes.toLocaleString()}
              </span>
            </p>
            <p className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
                <span className="h-0.5 w-2.5 rounded-full bg-[#e34948] dark:bg-[#e66767]" />
                Dislikes
              </span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
                {hovered.dislikes.toLocaleString()}
              </span>
            </p>
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>Vote trend over the last two weeks</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Likes</th>
            <th scope="col">Dislikes</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{formatShortDate(d.date)}</td>
              <td>{d.likes}</td>
              <td>{d.dislikes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
