"use client"

import type { PersonalityResult } from "@/lib/personality"
import { MoodSpectrum } from "./mood-spectrum"
import { GenreChart } from "./genre-chart"
import { Music2 } from "lucide-react"

interface PersonalityCardProps {
  result: PersonalityResult
}

export function PersonalityCard({ result }: PersonalityCardProps) {
  return (
    <div
      id="personality-card-export"
      className="rounded-2xl border border-border bg-gradient-to-br from-card to-secondary/30 p-12 space-y-8 shadow-xl"
    >
      {/* Header with Archetype */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Music2 className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-4xl font-bold">{result.archetype}</h1>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {result.archetypeDescription}
        </p>
      </div>

      <div className="h-px bg-border" />

      {/* Mood Spectrum */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Mood Spectrum</h2>
        <MoodSpectrum spectrum={result.moodSpectrum} />
      </div>

      <div className="h-px bg-border" />

      {/* Genre DNA */}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <h2 className="text-xl font-semibold">Genre DNA</h2>
          <div className="space-y-2">
            {result.genreDNA.map((genre, idx) => (
              <div key={genre.genre} className="text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-muted-foreground">{genre.genre}</span>
                  <span className="font-semibold text-primary">{genre.percentage}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary/50 rounded-full"
                    style={{ width: `${genre.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pie Chart */}
        <div className="md:col-span-2 flex items-center justify-center">
          <GenreChart genreDNA={result.genreDNA} />
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* Alter Ego */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Alter Ego</h2>
        <div className="rounded-lg border border-border/50 bg-secondary/50 p-6 space-y-3">
          <h3 className="text-2xl font-bold text-primary">{result.alterEgo.name}</h3>
          <p className="text-base text-muted-foreground leading-relaxed">
            {result.alterEgo.description}
          </p>
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* Stats Footer */}
      <div className="grid grid-cols-3 gap-4 pt-4">
        <div className="text-center space-y-1">
          <p className="text-3xl font-bold text-primary">{result.stats.totalTracks}</p>
          <p className="text-xs text-muted-foreground">Tracks Analyzed</p>
        </div>
        <div className="text-center space-y-1">
          <p className="text-3xl font-bold text-primary">{result.stats.averagePopularity}</p>
          <p className="text-xs text-muted-foreground">Avg. Popularity</p>
        </div>
        <div className="text-center space-y-1">
          <p className="text-3xl font-bold text-primary">{result.stats.diversityScore}%</p>
          <p className="text-xs text-muted-foreground">Diversity Score</p>
        </div>
      </div>

      {/* Moodify Branding */}
      <div className="pt-4 text-center text-xs text-muted-foreground">
        Made with <span className="text-primary">Moodify</span> • Your music personality
      </div>
    </div>
  )
}
