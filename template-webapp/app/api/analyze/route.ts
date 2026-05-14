import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { mockGetUserTopTracks } from "@/lib/spotify"
import { analyzePersonality, type PersonalityResult } from "@/lib/personality"
import {
  fetchSpotifyTopTracks,
  refreshSpotifyAccessToken,
} from "@/lib/spotify-oauth"

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { data: connection } = await supabase
      .from("spotify_connections")
      .select("*")
      .eq("user_id", user.id)
      .single()

    let tracks
    let source: "spotify" | "demo" = "demo"

    if (connection) {
      const expiresAt = new Date(connection.expires_at).getTime()
      let accessToken = connection.access_token

      if (Number.isFinite(expiresAt) && expiresAt <= Date.now() && connection.refresh_token) {
        const refreshed = await refreshSpotifyAccessToken(connection.refresh_token)
        accessToken = refreshed.access_token

        const { error: refreshError } = await supabase
          .from("spotify_connections")
          .update({
            access_token: refreshed.access_token,
            refresh_token: refreshed.refresh_token ?? connection.refresh_token,
            scope: refreshed.scope,
            token_type: refreshed.token_type,
            expires_at: new Date(Date.now() + refreshed.expires_in * 1000).toISOString(),
            last_synced_at: new Date().toISOString(),
          })
          .eq("user_id", user.id)

        if (refreshError) {
          console.error("[API] Failed to persist refreshed Spotify token:", refreshError)
        }
      }

      try {
        tracks = await fetchSpotifyTopTracks(accessToken, 50)
        source = "spotify"
      } catch (spotifyError) {
        console.error("[API] Spotify fetch failed, falling back to mock data:", spotifyError)
        tracks = await mockGetUserTopTracks(50)
      }
    } else {
      // Fallback when Spotify is not connected yet
      tracks = await mockGetUserTopTracks(50)
    }

    const result: PersonalityResult = analyzePersonality(tracks)
    const resultId = `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return NextResponse.json(
      {
        resultId,
        result,
        source,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("[API] Analysis error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Analysis failed",
      },
      { status: 500 }
    )
  }
}
