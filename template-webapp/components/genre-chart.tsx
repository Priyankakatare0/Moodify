"use client"

import type { GenreBreakdown } from "@/lib/personality"

interface GenreChartProps {
  genreDNA: GenreBreakdown[]
}

export function GenreChart({ genreDNA }: GenreChartProps) {
  // Colors for pie chart segments
  const colors = [
    "#c41e3a", // primary burgundy
    "#8B3A3A", // darker burgundy
    "#A04040", // medium burgundy
    "#D44545", // lighter burgundy
    "#D97373", // lighter still
    "#E59B9B", // pale burgundy
    "#8B1538", // dark burgundy
    "#B82E47", // medium-dark burgundy
  ]

  const slices = genreDNA.map((genre, idx) => {
    const sliceAngle = (genre.percentage / 100) * 360
    const startAngle =
      -90 + genreDNA.slice(0, idx).reduce((sum, entry) => sum + (entry.percentage / 100) * 360, 0)
    const endAngle = startAngle + sliceAngle

    // Convert to radians
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    // Calculate arc path
    const radius = 80
    const x1 = 100 + radius * Math.cos(startRad)
    const y1 = 100 + radius * Math.sin(startRad)
    const x2 = 100 + radius * Math.cos(endRad)
    const y2 = 100 + radius * Math.sin(endRad)

    const largeArc = sliceAngle > 180 ? 1 : 0
    const path = `M 100 100 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`

    // Calculate label position
    const labelAngle = startRad + (endRad - startRad) / 2
    const labelRadius = radius * 0.65
    const labelX = 100 + labelRadius * Math.cos(labelAngle)
    const labelY = 100 + labelRadius * Math.sin(labelAngle)

    return {
      path,
      labelX,
      labelY,
      percentage: genre.percentage,
      color: colors[idx % colors.length],
    }
  })

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 200" className="w-48 h-48" style={{ filter: "drop-shadow(0 4px 12px rgba(196, 30, 58, 0.15))" }}>
        {/* Pie slices */}
        {slices.map((slice, idx) => (
          <path
            key={`slice-${idx}`}
            d={slice.path}
            fill={slice.color}
            opacity="0.85"
            style={{
              transition: "opacity 0.2s",
            }}
          />
        ))}

        {/* Percentage labels */}
        {slices.map((slice, idx) => (
          slice.percentage > 8 && (
            <text
              key={`label-${idx}`}
              x={slice.labelX}
              y={slice.labelY}
              textAnchor="middle"
              dy="0.3em"
              className="text-xs font-bold"
              fill="white"
              style={{
                textShadow: "0 1px 2px rgba(0, 0, 0, 0.5)",
                pointerEvents: "none",
              }}
            >
              {slice.percentage}%
            </text>
          )
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-6 grid grid-cols-2 gap-2 text-xs w-full max-w-xs">
        {genreDNA.map((genre, idx) => (
          <div key={genre.genre} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: colors[idx % colors.length] }}
            />
            <span className="text-muted-foreground truncate">{genre.genre}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
