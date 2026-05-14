import "server-only"

import crypto from "crypto"
import type { SpotifyTrack } from "./personality"

const SPOTIFY_AUTHORIZE_URL = "https://accounts.spotify.com/authorize"
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
const SPOTIFY_API_BASE_URL = "https://api.spotify.com/v1"

export type SpotifyConnectionRecord = {
  spotify_user_id: string
  spotify_display_name: string | null
  spotify_email: string | null
  spotify_avatar_url: string | null
  access_token: string
  refresh_token: string | null
  token_type: string
  scope: string | null
  expires_at: string
  last_synced_at: string | null
}

export type SpotifyTokenResponse = {
  access_token: string
  token_type: string
  scope: string
  expires_in: number
  refresh_token?: string
}

function getSpotifyClientId() {
  return process.env.SPOTIFY_CLIENT_ID || process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || null
}

function getSpotifyClientSecret() {
  return process.env.SPOTIFY_CLIENT_SECRET || null
}

export function getSpotifyRedirectUri(request?: Request) {
  return (
    process.env.SPOTIFY_REDIRECT_URI ||
    process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI ||
    (request ? new URL("/api/spotify/callback", request.url).toString() : "http://127.0.0.1:3000/api/spotify/callback")
  )
}

export function isSpotifyEnabled() {
  return Boolean(getSpotifyClientId())
}

export function createSpotifyState() {
  return crypto.randomBytes(16).toString("hex")
}

export function createSpotifyCodeVerifier() {
  return crypto.randomBytes(64).toString("base64url")
}

export function createSpotifyCodeChallenge(verifier: string) {
  return crypto.createHash("sha256").update(verifier).digest("base64url")
}

export function buildSpotifyAuthorizeUrl(params: {
  redirectUri: string
  codeChallenge: string
  state: string
}) {
  const clientId = getSpotifyClientId()

  if (!clientId) {
    throw new Error("Spotify client id is not configured")
  }

  const url = new URL(SPOTIFY_AUTHORIZE_URL)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("scope", "user-read-email user-read-private user-top-read")
  url.searchParams.set("redirect_uri", params.redirectUri)
  url.searchParams.set("state", params.state)
  url.searchParams.set("code_challenge_method", "S256")
  url.searchParams.set("code_challenge", params.codeChallenge)
  return url.toString()
}

async function spotifyTokenRequest(body: URLSearchParams) {
  const clientId = getSpotifyClientId()
  const clientSecret = getSpotifyClientSecret()

  if (!clientId) {
    throw new Error("Spotify client id is not configured")
  }

  const headers = new Headers({
    "Content-Type": "application/x-www-form-urlencoded",
  })

  if (clientSecret) {
    headers.set("Authorization", `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`)
  }

  body.set("client_id", clientId)

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers,
    body,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Spotify token exchange failed: ${errorText}`)
  }

  return (await response.json()) as SpotifyTokenResponse
}

export async function exchangeSpotifyCode(params: {
  code: string
  codeVerifier: string
  redirectUri: string
}) {
  const body = new URLSearchParams()
  body.set("grant_type", "authorization_code")
  body.set("code", params.code)
  body.set("redirect_uri", params.redirectUri)
  body.set("code_verifier", params.codeVerifier)

  return spotifyTokenRequest(body)
}

export async function refreshSpotifyAccessToken(refreshToken: string) {
  const body = new URLSearchParams()
  body.set("grant_type", "refresh_token")
  body.set("refresh_token", refreshToken)

  return spotifyTokenRequest(body)
}

export async function fetchSpotifyProfile(accessToken: string) {
  const response = await fetch(`${SPOTIFY_API_BASE_URL}/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Spotify profile request failed: ${errorText}`)
  }

  return response.json() as Promise<{
    id: string
    display_name: string | null
    email?: string | null
    images?: Array<{ url: string }>
  }>
}

export async function fetchSpotifyTopTracks(accessToken: string, limit = 50) {
  const response = await fetch(`${SPOTIFY_API_BASE_URL}/me/top/tracks?limit=${limit}&time_range=medium_term`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Spotify top tracks request failed: ${errorText}`)
  }

  const data = await response.json()
  const items = data.items || []
  const trackIds = items.map((track: any) => track.id).filter(Boolean)
  const artistIds = Array.from(new Set(items.flatMap((track: any) => (track.artists || []).map((artist: any) => artist.id)).filter(Boolean)))

  const [audioFeaturesResponse, artistsResponse] = await Promise.all([
    trackIds.length
      ? fetch(`${SPOTIFY_API_BASE_URL}/audio-features?ids=${trackIds.join(",")}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
      : Promise.resolve(null),
    artistIds.length
      ? fetch(`${SPOTIFY_API_BASE_URL}/artists?ids=${artistIds.join(",")}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
      : Promise.resolve(null),
  ])

  let audioFeaturesByTrackId = new Map<string, any>()
  if (audioFeaturesResponse && audioFeaturesResponse.ok) {
    const audioFeatureData = await audioFeaturesResponse.json()
    for (const feature of audioFeatureData.audio_features || []) {
      if (feature?.id) {
        audioFeaturesByTrackId.set(feature.id, feature)
      }
    }
  }

  let genresByArtistId = new Map<string, string[]>()
  if (artistsResponse && artistsResponse.ok) {
    const artistData = await artistsResponse.json()
    for (const artist of artistData.artists || []) {
      if (artist?.id) {
        genresByArtistId.set(artist.id, artist.genres || [])
      }
    }
  }

  return items.map((track: any, index: number): SpotifyTrack => {
    const primaryArtist = track.artists?.[0]
    const audioFeatures = audioFeaturesByTrackId.get(track.id) || {}
    const genres = primaryArtist?.id ? genresByArtistId.get(primaryArtist.id) || [] : []

    return {
    id: track.id ?? `spotify-${index}`,
    name: track.name,
    artist: track.artists?.[0]?.name ?? "Unknown Artist",
    popularity: track.popularity ?? 0,
    energy: audioFeatures.energy ?? 0.5,
    valence: audioFeatures.valence ?? 0.5,
    danceability: audioFeatures.danceability ?? 0.5,
    acousticness: audioFeatures.acousticness ?? 0.5,
    genres,
  }
  })
}