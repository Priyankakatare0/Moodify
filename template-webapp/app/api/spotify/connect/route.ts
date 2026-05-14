import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  buildSpotifyAuthorizeUrl,
  createSpotifyCodeChallenge,
  createSpotifyCodeVerifier,
  getSpotifyRedirectUri,
  createSpotifyState,
  isSpotifyEnabled,
} from "@/lib/spotify-oauth"

export async function GET(request: Request) {
  if (!isSpotifyEnabled()) {
    return NextResponse.json(
      { error: "Spotify is not configured yet. Set SPOTIFY_CLIENT_ID to enable connect." },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login?returnUrl=/analyze", request.url))
  }

  const verifier = createSpotifyCodeVerifier()
  const challenge = createSpotifyCodeChallenge(verifier)
  const state = createSpotifyState()
  const redirectUri = getSpotifyRedirectUri(request)
  const authorizeUrl = buildSpotifyAuthorizeUrl({
    redirectUri,
    codeChallenge: challenge,
    state,
  })

  const response = NextResponse.redirect(authorizeUrl)
  response.cookies.set("moodify_spotify_verifier", verifier, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/spotify",
    maxAge: 60 * 10,
  })
  response.cookies.set("moodify_spotify_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/spotify",
    maxAge: 60 * 10,
  })

  return response
}