/**
 * Personality Algorithm
 * Transforms Spotify listening data into personality archetypes, mood spectrums, and personas
 */

export interface SpotifyTrack {
  id: string
  name: string
  artist: string
  popularity: number
  energy: number // 0-1
  valence: number // 0-1 (positivity)
  danceability: number // 0-1
  acousticness: number // 0-1
  genres: string[]
}

export interface PersonalityResult {
  archetype: string
  archetypeDescription: string
  moodSpectrum: MoodSpectrum
  genreDNA: GenreBreakdown[]
  alterEgo: {
    name: string
    description: string
  }
  stats: {
    totalTracks: number
    averagePopularity: number
    diversityScore: number
  }
}

export interface MoodSpectrum {
  calm: number // 0-100
  energetic: number // 0-100
  dark: number // 0-100
  bright: number // 0-100
  introspective: number // 0-100
  social: number // 0-100
}

export interface GenreBreakdown {
  genre: string
  percentage: number
}

/**
 * 8 Listening Archetypes
 */
export const ARCHETYPES = {
  LATE_NIGHT_CURATOR: {
    name: "Late-Night Curator",
    description: "You find niche tracks before they trend and organize moods like a ritual.",
  },
  CASUAL_ENJOYER: {
    name: "Casual Enjoyer",
    description: "You stream what feels good in the moment—variety without overthinking.",
  },
  GENRE_EXPLORER: {
    name: "Genre Explorer",
    description: "Your taste spans wildly different styles. You collect sounds the way others collect art.",
  },
  OBSESSIVE_COLLECTOR: {
    name: "Obsessive Collector",
    description: "Deep dives into specific artists and eras. Your taste is curated, not random.",
  },
  MOOD_ALCHEMIST: {
    name: "Mood Alchemist",
    description: "You choose music to shape how you feel—a perfect soundtrack for every emotion.",
  },
  POP_DEVOTEE: {
    name: "Pop Devotee",
    description: "You know the hits, love the mainstream, and aren't afraid to vibe with the masses.",
  },
  UNDERGROUND_REBEL: {
    name: "Underground Rebel",
    description: "Mainstream is beneath you. Your taste thrives in indie, experimental, and obscure corners.",
  },
  SENTIMENTAL_WANDERER: {
    name: "Sentimental Wanderer",
    description: "Music is memory. You return to old favorites and let nostalgia guide your playlists.",
  },
}

/**
 * Classify listening archetype based on taste metrics
 */
function classifyArchetype(
  tracks: SpotifyTrack[],
  diversityScore: number,
  avgPopularity: number
): string {
  // Calculate metrics
  const avgEnergy = tracks.reduce((sum, t) => sum + t.energy, 0) / tracks.length
  const avgValence = tracks.reduce((sum, t) => sum + t.valence, 0) / tracks.length
  const avgAcousticness = tracks.reduce((sum, t) => sum + t.acousticness, 0) / tracks.length

  // Mood-driven classification
  if (avgValence > 0.7 && avgEnergy > 0.65) {
    return "POP_DEVOTEE"
  }
  if (avgAcousticness > 0.6 && avgValence < 0.5) {
    return "SENTIMENTAL_WANDERER"
  }

  // Taste diversity classification
  if (diversityScore > 0.8) {
    return "GENRE_EXPLORER"
  }
  if (diversityScore < 0.4 && avgPopularity < 40) {
    return "UNDERGROUND_REBEL"
  }
  if (diversityScore < 0.3) {
    return "OBSESSIVE_COLLECTOR"
  }

  // Mood-based classification
  if (avgEnergy > 0.7) {
    return "MOOD_ALCHEMIST"
  }
  if (avgPopularity < 50 && diversityScore > 0.6) {
    return "LATE_NIGHT_CURATOR"
  }

  return "CASUAL_ENJOYER"
}

/**
 * Calculate mood spectrum from audio features
 */
function calculateMoodSpectrum(tracks: SpotifyTrack[]): MoodSpectrum {
  const avgEnergy = tracks.reduce((sum, t) => sum + t.energy, 0) / tracks.length
  const avgValence = tracks.reduce((sum, t) => sum + t.valence, 0) / tracks.length
  const avgDanceability = tracks.reduce((sum, t) => sum + t.danceability, 0) / tracks.length
  const avgAcousticness = tracks.reduce((sum, t) => sum + t.acousticness, 0) / tracks.length

  return {
    calm: Math.round((1 - avgEnergy) * 100),
    energetic: Math.round(avgEnergy * 100),
    dark: Math.round((1 - avgValence) * 100),
    bright: Math.round(avgValence * 100),
    introspective: Math.round(avgAcousticness * 100),
    social: Math.round(avgDanceability * 100),
  }
}

/**
 * Extract genre DNA from tracks
 */
function extractGenreDNA(tracks: SpotifyTrack[]): GenreBreakdown[] {
  const genreCount: { [key: string]: number } = {}

  tracks.forEach((track) => {
    track.genres.forEach((genre) => {
      genreCount[genre] = (genreCount[genre] || 0) + 1
    })
  })

  // Sort and take top 8
  const topGenres = Object.entries(genreCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)

  const total = topGenres.reduce((sum, [, count]) => sum + count, 0)

  return topGenres.map(([genre, count]) => ({
    genre: genre
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" "),
    percentage: Math.round((count / total) * 100),
  }))
}

/**
 * Generate alter ego persona name and description
 */
function generateAlterEgo(
  archetype: string,
  moodSpectrum: MoodSpectrum,
  genreDNA: GenreBreakdown[]
): { name: string; description: string } {
  // Map archetypes to persona traits
  const personalityTraits: { [key: string]: string[] } = {
    LATE_NIGHT_CURATOR: ["Velvet", "Midnight", "Mystic"],
    CASUAL_ENJOYER: ["Wandering", "Free", "Breezy"],
    GENRE_EXPLORER: ["Rainbow", "Kaleidoscope", "Spectrum"],
    OBSESSIVE_COLLECTOR: ["Obsidian", "Precise", "Archaeologist"],
    MOOD_ALCHEMIST: ["Chromatic", "Shapeshifter", "Emotional"],
    POP_DEVOTEE: ["Glitter", "Golden", "Radiator"],
    UNDERGROUND_REBEL: ["Shadow", "Cipher", "Phantom"],
    SENTIMENTAL_WANDERER: ["Echo", "Nostalgic", "Reverie"],
  }

  const moodTrait = moodSpectrum.dark > 50 ? "Dark" : moodSpectrum.bright > 50 ? "Bright" : "Neutral"
  const energyTrait = moodSpectrum.energetic > 60 ? "Dynamic" : moodSpectrum.calm > 60 ? "Serene" : "Balanced"

  const traits = personalityTraits[archetype] || ["Mystic", "Wanderer"]
  const namePrefix = traits[Math.floor(Math.random() * traits.length)]
  const nameSuffix = [
    "Analyst",
    "Virtuoso",
    "Sage",
    "Phantom",
    "Soul",
    "Spirit",
    "Echo",
    "Wave",
  ][Math.floor(Math.random() * 8)]

  const alterEgoName = `The ${namePrefix} ${nameSuffix}`

  // Build description from traits
  const primaryGenre = genreDNA[0]?.genre || "Eclectic"
  const descriptionTemplates = [
    `A ${energyTrait.toLowerCase()} persona with ${moodTrait.toLowerCase()} sensibilities. ${primaryGenre}-infused and endlessly curious.`,
    `${moodTrait} yet captivating, blending ${primaryGenre} with introspection. You are ${energyTrait.toLowerCase()} and unpredictable.`,
    `An embodiment of ${primaryGenre} and ${moodTrait.toLowerCase()} moods. ${energyTrait}, intuitive, and always evolving.`,
  ]

  return {
    name: alterEgoName,
    description: descriptionTemplates[Math.floor(Math.random() * descriptionTemplates.length)],
  }
}

/**
 * Calculate diversity score (0-1)
 * Based on how varied the genres and artists are
 */
function calculateDiversityScore(tracks: SpotifyTrack[]): number {
  const uniqueGenres = new Set(tracks.flatMap((t) => t.genres)).size
  const uniqueArtists = new Set(tracks.map((t) => t.artist)).size

  const genreDiversity = Math.min(uniqueGenres / 20, 1) // Max out at 20 genres
  const artistDiversity = Math.min(uniqueArtists / tracks.length, 1) // Many different artists

  return (genreDiversity + artistDiversity) / 2
}

/**
 * Main function: analyze listening data and generate personality
 */
export function analyzePersonality(tracks: SpotifyTrack[]): PersonalityResult {
  if (tracks.length === 0) {
    throw new Error("No tracks provided for analysis")
  }

  // Calculate base metrics
  const diversityScore = calculateDiversityScore(tracks)
  const avgPopularity = tracks.reduce((sum, t) => sum + t.popularity, 0) / tracks.length

  // Generate each component
  const archetypeKey = classifyArchetype(tracks, diversityScore, avgPopularity)
  const archetype = ARCHETYPES[archetypeKey as keyof typeof ARCHETYPES]
  const moodSpectrum = calculateMoodSpectrum(tracks)
  const genreDNA = extractGenreDNA(tracks)
  const alterEgo = generateAlterEgo(archetypeKey, moodSpectrum, genreDNA)

  return {
    archetype: archetype.name,
    archetypeDescription: archetype.description,
    moodSpectrum,
    genreDNA,
    alterEgo,
    stats: {
      totalTracks: tracks.length,
      averagePopularity: Math.round(avgPopularity),
      diversityScore: Math.round(diversityScore * 100),
    },
  }
}
