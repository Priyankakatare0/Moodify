import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import {
  exchangeSpotifyCode,
  fetchSpotifyProfile,
  getSpotifyRedirectUri,
  isSpotifyEnabled,
} from "@/lib/spotify-oauth"

export async function GET(request: Request) {
  if (!isSpotifyEnabled()) {
    return NextResponse.redirect(new URL("/analyze?spotify=missing_config", request.url))
  }

  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const error = url.searchParams.get("error")

  if (error) {
    return NextResponse.redirect(new URL(`/analyze?spotify_error=${encodeURIComponent(error)}`, request.url))
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL("/analyze?spotify_error=missing_code", request.url))
  }

  const cookieStore = await cookies()
  const verifier = cookieStore.get("moodify_spotify_verifier")?.value
  const storedState = cookieStore.get("moodify_spotify_state")?.value

  if (!verifier || !storedState || storedState !== state) {
    return NextResponse.redirect(new URL("/analyze?spotify_error=invalid_state", request.url))
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login?returnUrl=/analyze", request.url))
  }

  const redirectUri = getSpotifyRedirectUri(request)
  const tokenResponse = await exchangeSpotifyCode({
    code,
    codeVerifier: verifier,
    redirectUri,
  })

  const profile = await fetchSpotifyProfile(tokenResponse.access_token)
  const adminClient = createAdminClient()
  const expiresAt = new Date(Date.now() + tokenResponse.expires_in * 1000).toISOString()
  const avatarUrl = profile.images?.[0]?.url ?? null

  const { error: upsertError } = await adminClient
    .from("spotify_connections")
    .upsert(
      {
        user_id: user.id,
        spotify_user_id: profile.id,
        spotify_display_name: profile.display_name,
        spotify_email: profile.email ?? null,
        spotify_avatar_url: avatarUrl,
        access_token: tokenResponse.access_token,
        refresh_token: tokenResponse.refresh_token ?? null,
        token_type: tokenResponse.token_type,
        scope: tokenResponse.scope,
        expires_at: expiresAt,
        last_synced_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )

  if (upsertError) {
    console.error("[Spotify OAuth] Failed to save connection:", upsertError)
    return NextResponse.redirect(new URL("/analyze?spotify_error=save_failed", request.url))
  }

  const response = NextResponse.redirect(new URL("/analyze?spotify=connected", request.url))
  response.cookies.delete("moodify_spotify_verifier")
  response.cookies.delete("moodify_spotify_state")
  return response
}