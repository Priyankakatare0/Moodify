/**
 * Mock Spotify Integration
 * Generates realistic test listening data for the personality analyzer
 * Later: Replace with real Spotify Web API calls
 */

import type { SpotifyTrack } from "./personality"

const MOCK_ARTISTS = [
  "The Weeknd",
  "Taylor Swift",
  "Drake",
  "Ariana Grande",
  "Bad Bunny",
  "Olivia Rodrigo",
  "Morgan Wallen",
  "Metro Boomin",
  "Billie Eilish",
  "Kanye West",
  "Radiohead",
  "Tame Impala",
  "Bon Iver",
  "Kendrick Lamar",
  "SZA",
  "Tyler, The Creator",
  "The National",
  "Grimes",
  "FKA twigs",
  "Phoebe Bridgers",
  "Dua Lipa",
  "Weeknd",
  "Dua Lipa",
  "The xx",
  "Caribou",
  "Jon Hopkins",
  "Charlotte Day Wilson",
  "Playboi Carti",
  "Nicki Minaj",
  "Coldplay",
]

const MOCK_GENRES = [
  "pop",
  "hip-hop",
  "rap",
  "r&b",
  "electronic",
  "indie",
  "alternative",
  "pop-rap",
  "trap",
  "soul",
  "rnb",
  "rock",
  "experimental",
  "synthwave",
  "indie-pop",
  "dream-pop",
  "art-pop",
  "ambient",
  "downtempo",
  "new-wave",
  "synth-pop",
  "cloud-rap",
  "bedroom-pop",
  "hyperpop",
]

const MOCK_TRACK_NAMES = [
  "Blinding Lights",
  "anti-hero",
  "One Dance",
  "thank u, next",
  "Gasolina",
  "drivers license",
  "Whiskey Myers",
  "Ripley",
  "Lungs",
  "Ghost Town",
  "Weird!",
  "Fake Plastic Trees",
  "The Less I Know The Better",
  "Holocene",
  "Pink + White",
  "Levitating",
  "Seven",
  "Sunroof",
  "Is This It",
  "Somebody Else",
  "XS",
  "good 4 u",
  "Industry Baby",
  "Heat Waves",
  "As It Was",
  "Vampire",
  "Unholy",
  "Flowers",
  "Blank Space",
  "God's Plan",
]

/**
 * Generate a random track with realistic audio features
 */
function generateRandomTrack(index: number): SpotifyTrack {
  const artist = MOCK_ARTISTS[Math.floor(Math.random() * MOCK_ARTISTS.length)]
  const trackName = MOCK_TRACK_NAMES[Math.floor(Math.random() * MOCK_TRACK_NAMES.length)]

  // Cluster audio features for realistic taste profiles
  // Some users like high energy/danceability, others prefer acoustic/calm
  const clusterType = Math.random()
  let baseEnergy: number
  let baseValence: number
  let baseDanceability: number
  let baseAcousticness: number

  if (clusterType < 0.33) {
    // High energy pop/hip-hop cluster
    baseEnergy = 0.6 + Math.random() * 0.4
    baseValence = 0.5 + Math.random() * 0.5
    baseDanceability = 0.6 + Math.random() * 0.4
    baseAcousticness = Math.random() * 0.3
  } else if (clusterType < 0.66) {
    // Introspective indie/alternative cluster
    baseEnergy = Math.random() * 0.5
    baseValence = 0.3 + Math.random() * 0.4
    baseDanceability = Math.random() * 0.4
    baseAcousticness = 0.4 + Math.random() * 0.6
  } else {
    // Electronic/experimental cluster
    baseEnergy = 0.4 + Math.random() * 0.6
    baseValence = Math.random() * 1
    baseDanceability = 0.5 + Math.random() * 0.5
    baseAcousticness = Math.random() * 0.2
  }

  return {
    id: `track_${index}`,
    name: trackName,
    artist,
    popularity: Math.floor(Math.random() * 100),
    energy: Math.min(Math.max(baseEnergy, 0), 1),
    valence: Math.min(Math.max(baseValence, 0), 1),
    danceability: Math.min(Math.max(baseDanceability, 0), 1),
    acousticness: Math.min(Math.max(baseAcousticness, 0), 1),
    genres: [
      MOCK_GENRES[Math.floor(Math.random() * MOCK_GENRES.length)],
      MOCK_GENRES[Math.floor(Math.random() * MOCK_GENRES.length)],
    ],
  }
}

/**
 * Generate mock user listening history
 */
export function generateMockListeningHistory(count: number = 50): SpotifyTrack[] {
  return Array.from({ length: count }, (_, i) => generateRandomTrack(i))
}

/**
 * Pre-built personality profiles for demo
 */
export const DEMO_PROFILES = {
  curator: () => generateMockListeningHistory(50),
  energetic: () => {
    // High energy, danceability, upbeat valence
    const tracks = Array.from({ length: 50 }, (_, i) => {
      const track = generateRandomTrack(i)
      return {
        ...track,
        energy: 0.7 + Math.random() * 0.3,
        valence: 0.6 + Math.random() * 0.4,
        danceability: 0.7 + Math.random() * 0.3,
      }
    })
    return tracks
  },
  introspective: () => {
    // Low energy, high acousticness, introspective mood
    const tracks = Array.from({ length: 50 }, (_, i) => {
      const track = generateRandomTrack(i)
      return {
        ...track,
        energy: Math.random() * 0.3,
        valence: 0.2 + Math.random() * 0.3,
        acousticness: 0.6 + Math.random() * 0.4,
        danceability: Math.random() * 0.3,
      }
    })
    return tracks
  },
  experimental: () => {
    // Highly diverse genres and features
    const genres = [
      "experimental",
      "ambient",
      "glitch",
      "noise",
      "drone",
      "industrial",
      "avant-garde",
      "post-rock",
    ]
    const tracks = Array.from({ length: 50 }, (_, i) => {
      const track = generateRandomTrack(i)
      return {
        ...track,
        genres: [genres[Math.floor(Math.random() * genres.length)]],
        popularity: Math.floor(Math.random() * 30), // Mostly obscure
        energy: Math.random(),
        valence: Math.random(),
      }
    })
    return tracks
  },
}

/**
 * Mock: Get user's top tracks from Spotify
 * In production: Use Spotify Web API /v1/me/top/tracks
 */
export async function mockGetUserTopTracks(
  limit: number = 50,
  profile?: keyof typeof DEMO_PROFILES
): Promise<SpotifyTrack[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  if (profile && profile in DEMO_PROFILES) {
    return DEMO_PROFILES[profile]()
  }

  return generateMockListeningHistory(limit)
}

/**
 * Mock: Refresh user Spotify token
 * In production: Use OAuth refresh token flow
 */
export async function mockRefreshSpotifyToken(): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return "mock_access_token_" + Date.now()
}

/**
 * Mock: Get current user's Spotify profile
 */
export async function mockGetSpotifyProfile() {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return {
    id: "mock_user_" + Math.random().toString(36).substr(2, 9),
    display_name: "Spotify User",
    external_urls: {
      spotify: "https://open.spotify.com/user/mock",
    },
    followers: {
      href: null,
      total: Math.floor(Math.random() * 1000),
    },
    href: "https://api.spotify.com/v1/users/mock",
    images: [
      {
        height: 640,
        url: "https://via.placeholder.com/640x640?text=Spotify+User",
        width: 640,
      },
    ],
    type: "user",
    uri: "spotify:user:mock",
  }
}
