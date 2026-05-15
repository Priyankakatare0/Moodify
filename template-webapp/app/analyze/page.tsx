"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"
import { CheckCircle2, Loader2, Music2, RefreshCw, Disc3 } from "lucide-react"
import { toast } from "sonner"

export default function AnalyzePage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [spotifyConnected, setSpotifyConnected] = useState(false)
  const [spotifyConnecting, setSpotifyConnecting] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const spotifyStatus = params.get("spotify")
    const spotifyError = params.get("spotify_error")
    const storedConnection = window.localStorage.getItem("moodify_spotify_connected")
    const pendingConnection = window.sessionStorage.getItem("moodify_spotify_pending")
    const pendingAt = window.sessionStorage.getItem("moodify_spotify_pending_at")

    if (storedConnection === "true") {
      setSpotifyConnected(true)
    }

    if (spotifyStatus === "connected" || pendingConnection === "true") {
      setSpotifyConnecting(true)
      if (spotifyStatus === "connected") {
        toast.success("Spotify connected. You can now analyze your real listening data.")
      }
      const pendingStartedAt = pendingAt ? Number(pendingAt) : Date.now()
      const elapsed = pendingStartedAt > 0 ? Date.now() - pendingStartedAt : 1000
      const delay = Math.max(1000 - elapsed, 0)
      const timer = window.setTimeout(() => {
        window.localStorage.setItem("moodify_spotify_connected", "true")
        window.sessionStorage.removeItem("moodify_spotify_pending")
        window.sessionStorage.removeItem("moodify_spotify_pending_at")
        setSpotifyConnecting(false)
        setSpotifyConnected(true)
      }, delay)
      window.history.replaceState({}, "", "/analyze")
      return () => clearTimeout(timer)
    }

    if (spotifyError) {
      window.sessionStorage.removeItem("moodify_spotify_pending")
      window.sessionStorage.removeItem("moodify_spotify_pending_at")
      setSpotifyConnecting(false)
      toast.error(`Spotify connect failed: ${spotifyError}`)
      window.history.replaceState({}, "", "/analyze")
    }
  }, [router])

  // Redirect to login if not authenticated
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-6 max-w-2xl px-6">
            <h1 className="text-4xl font-bold">Sign in to analyze your taste</h1>
            <p className="text-lg text-muted-foreground">
              Create an account or sign in to reveal your Spotify personality.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/signup">Create Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleAnalyze = async () => {
    try {
      setIsAnalyzing(true)
      setError(null)

      // Call the analyze API endpoint
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Analysis failed")
      }

      const { resultId } = await response.json()

      // Redirect to results page
      router.push(`/results/${resultId}`)
    } catch (err) {
      console.error("Analysis error:", err)
      setError(err instanceof Error ? err.message : "Failed to analyze taste")
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      <main className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-3xl px-6 py-16">
          {/* Header */}
          <div className="text-center space-y-6 mb-12">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Music2 className="w-8 h-8 text-primary" />
              </div>
            </div>
            <h1 className="text-5xl font-bold">Ready to reveal your taste?</h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              We&apos;ll analyze your top 50 Spotify tracks and generate a personalized personality
              profile with your archetype, mood spectrum, genre DNA, and alter ego.
            </p>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <div className="rounded-lg border border-border bg-card p-6 space-y-3">
              <h3 className="font-semibold text-lg">What we analyze</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>✓ Your listening archetype</li>
                <li>✓ Mood spectrum breakdown</li>
                <li>✓ Genre DNA composition</li>
                <li>✓ Unique alter ego persona</li>
              </ul>
            </div>
            <div className="rounded-lg border border-border bg-card p-6 space-y-3">
              <h3 className="font-semibold text-lg">What you get</h3>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>✓ High-quality PDF export</li>
                <li>✓ Personal insights</li>
                <li>✓ One-tap sharing</li>
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-primary/20 bg-primary/5 p-6 mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-medium">
                <Disc3 className={`w-4 h-4 ${spotifyConnected ? "text-green-600 dark:text-green-400" : "text-primary"}`} />
                <span className={spotifyConnected ? "text-green-600 dark:text-green-400" : "text-primary"}>
                  {spotifyConnected ? "Connected" : "Connect Spotify"}
                </span>
                {spotifyConnected && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-green-600 dark:text-green-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ready
                  </span>
                )}
                {spotifyConnecting && !spotifyConnected && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Connecting...
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground max-w-2xl">
                Connect your Spotify account to use your real top tracks for analysis. If you skip this step, Moodify will keep using demo data.
              </p>
            </div>
            {spotifyConnected ? (
              <Button variant="outline" className="md:self-center bg-transparent border-green-500/30 text-green-600 hover:text-green-700 hover:bg-green-500/10" disabled>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Connected
              </Button>
            ) : spotifyConnecting ? (
              <Button variant="outline" className="md:self-center bg-transparent border-amber-500/30 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10" disabled>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </Button>
            ) : (
              <Button
                variant="outline"
                className="md:self-center bg-transparent"
                onClick={() => {
                  try {
                    window.sessionStorage.setItem("moodify_spotify_pending", "true")
                    window.sessionStorage.setItem("moodify_spotify_pending_at", Date.now().toString())
                    setSpotifyConnecting(true)
                  } catch (e) {
                    // ignore
                  }
                  window.location.href = "/api/spotify/connect"
                }}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Connect Spotify
              </Button>
            )}
          </div>

          {/* Action Section */}
          <div className="space-y-6">
            {error && (
              <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !spotifyConnected}
              size="lg"
              className="w-full py-6 text-lg"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing your taste...
                </>
              ) : (
                <>
                  <Music2 className="w-5 h-5 mr-2" />
                  Reveal My Personality
                </>
              )}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Takes about 10-15 seconds • No Spotify data is stored
            </p>
          </div>

          {/* Demo Section */}
          <div className="mt-16 pt-12 border-t border-border">
            <p className="text-center text-sm text-muted-foreground mb-6">
              Want to try without Spotify? View a demo:
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/results/demo-curator")}
              >
                Late-Night Curator
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/results/demo-energetic")}
              >
                Pop Devotee
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/results/demo-introspective")}
              >
                Sentimental Wanderer
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
