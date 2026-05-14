"use client"

import type { MoodSpectrum as MoodSpectrumType } from "@/lib/personality"

interface MoodSpectrumProps {
  spectrum: MoodSpectrumType
}

export function MoodSpectrum({ spectrum }: MoodSpectrumProps) {
  const pairs = [
    { label1: "Calm", key1: "calm", label2: "Energetic", key2: "energetic" },
    { label1: "Dark", key1: "dark", label2: "Bright", key2: "bright" },
    { label1: "Introspective", key1: "introspective", label2: "Social", key2: "social" },
  ]

  return (
    <div className="space-y-6">
      {pairs.map((pair) => (
        <div key={pair.key1} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{pair.label1}</span>
            <span className="text-muted-foreground">{pair.label2}</span>
          </div>
          <div className="relative h-4 bg-secondary/50 rounded-full overflow-hidden border border-border/50">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/20" />

            {/* Value indicator */}
            <div
              className="absolute h-full w-1.5 bg-gradient-to-b from-primary to-primary/60 rounded-full shadow-lg"
              style={{
                left: `${(spectrum[pair.key2 as keyof MoodSpectrumType] / 100) * 100}%`,
                transform: "translateX(-50%)",
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-primary">{spectrum[pair.key1 as keyof MoodSpectrumType]}%</span>
            <span className="font-semibold text-primary">{spectrum[pair.key2 as keyof MoodSpectrumType]}%</span>
          </div>
        </div>
      ))}
    </div>
  )
}
