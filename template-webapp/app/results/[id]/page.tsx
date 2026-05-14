"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { PersonalityCard } from "@/components/personality-card"
import { Button } from "@/components/ui/button"
import { Loader2, Download, Share2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useSubscription } from "@/contexts/subscription-context"
import { toast } from "sonner"
import type { PersonalityResult } from "@/lib/personality"
import { mockGetUserTopTracks, DEMO_PROFILES } from "@/lib/spotify"
import { analyzePersonality } from "@/lib/personality"
import Link from "next/link"

export default function ResultsPage() {
  const params = useParams()
  const resultId = params.id as string
  const { user } = useAuth()
  const { isPro } = useSubscription()
  const [result, setResult] = useState<PersonalityResult | null>(null)
  const [resultSource, setResultSource] = useState<"spotify" | "demo">("demo")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  // Fetch result data
  useEffect(() => {
    const fetchResult = async () => {
      try {
        setIsLoading(true)

        let personalities: PersonalityResult

        // Check if this is a demo result
        if (resultId.startsWith("demo-")) {
          const demoType = resultId.replace("demo-", "") as keyof typeof DEMO_PROFILES
          const tracks = await DEMO_PROFILES[demoType]?.() || (await mockGetUserTopTracks())
          personalities = analyzePersonality(tracks)
          setResultSource("demo")
        } else {
          // In production: fetch from database
          // For now, re-analyze (result is not persisted)
          const response = await fetch("/api/analyze", { method: "POST" })

          if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.error || "Failed to load result")
          }

          const payload = await response.json()
          personalities = payload.result as PersonalityResult
          setResultSource((payload.source as "spotify" | "demo") || "demo")
        }

        setResult(personalities)
      } catch (err) {
        console.error("Failed to fetch result:", err)
        setError(err instanceof Error ? err.message : "Failed to load results")
      } finally {
        setIsLoading(false)
      }
    }

    fetchResult()
  }, [resultId])

  const handleExport = async () => {
    try {
      // Check if result is loaded
      if (!result) {
        toast.error("Result not loaded yet")
        return
      }

      // Gate export for non-Pro users
      if (!isPro) {
        toast.error("Upgrade to Pro for PDF export", {
          action: {
            label: "Upgrade",
            onClick: () => {
              window.location.href = "/upgrade"
            },
          },
          duration: 6000,
        })
        return
      }

      setIsExporting(true)

      const { jsPDF } = await import("jspdf")
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const margin = 16
      const contentWidth = pageWidth - margin * 2

      const colors = {
        background: [10, 10, 12] as const,
        panel: [18, 18, 22] as const,
        panelAlt: [27, 27, 33] as const,
        accent: [244, 63, 94] as const,
        text: [245, 245, 245] as const,
        muted: [160, 160, 170] as const,
        line: [48, 48, 58] as const,
        fill: [244, 63, 94] as const,
      }

      const title = result?.archetype || "Moodify Personality"
      const description = result?.archetypeDescription || "Your music personality, distilled into a shareable profile."

      const wrapText = (text: string, width: number) => doc.splitTextToSize(text, width) as string[]
      const addSectionTitle = (text: string, y: number) => {
        doc.setTextColor(...colors.text)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(14)
        doc.text(text, margin, y)
      }

      doc.setFillColor(...colors.background)
      doc.rect(0, 0, pageWidth, pageHeight, "F")

      // Header card
      doc.setFillColor(...colors.panel)
      doc.setDrawColor(...colors.line)
      doc.roundedRect(margin, margin, contentWidth, 44, 5, 5, "FD")
      doc.setTextColor(...colors.accent)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(24)
      doc.text(title, margin + 8, 34)
      doc.setTextColor(...colors.muted)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(10)
      doc.text("Moodify Spotify Personality Card", margin + 8, 43)
      const introLines = wrapText(description, contentWidth - 16)
      doc.setTextColor(...colors.text)
      doc.setFontSize(11)
      doc.text(introLines, margin + 8, 53)

      let currentY = 74

      // Mood spectrum
      addSectionTitle("Mood Spectrum", currentY)
      currentY += 6

      const moodPairs = [
        { left: "Calm", right: "Energetic", leftValue: result.moodSpectrum.calm, rightValue: result.moodSpectrum.energetic },
        { left: "Dark", right: "Bright", leftValue: result.moodSpectrum.dark, rightValue: result.moodSpectrum.bright },
        { left: "Introspective", right: "Social", leftValue: result.moodSpectrum.introspective, rightValue: result.moodSpectrum.social },
      ]

      moodPairs.forEach((pair) => {
        doc.setTextColor(...colors.muted)
        doc.setFontSize(10)
        doc.text(pair.left, margin, currentY + 4)
        doc.text(pair.right, pageWidth - margin, currentY + 4, { align: "right" })

        const barY = currentY + 7
        const barWidth = contentWidth
        doc.setFillColor(...colors.panelAlt)
        doc.roundedRect(margin, barY, barWidth, 5, 2.5, 2.5, "F")
        doc.setFillColor(...colors.fill)
        doc.roundedRect(margin, barY, barWidth * (pair.rightValue / 100), 5, 2.5, 2.5, "F")
        doc.setTextColor(...colors.text)
        doc.setFontSize(9)
        doc.text(`${pair.leftValue}%`, margin, barY + 10)
        doc.text(`${pair.rightValue}%`, pageWidth - margin, barY + 10, { align: "right" })

        currentY += 20
      })

      currentY += 2

      // Genre DNA
      addSectionTitle("Genre DNA", currentY)
      currentY += 7

      result.genreDNA.slice(0, 6).forEach((genre) => {
        doc.setTextColor(...colors.text)
        doc.setFontSize(10)
        doc.text(genre.genre, margin, currentY + 4)
        doc.setTextColor(...colors.accent)
        doc.text(`${genre.percentage}%`, pageWidth - margin, currentY + 4, { align: "right" })

        const barY = currentY + 7
        const barWidth = contentWidth
        doc.setFillColor(...colors.panelAlt)
        doc.roundedRect(margin, barY, barWidth, 4, 2, 2, "F")
        doc.setFillColor(...colors.fill)
        doc.roundedRect(margin, barY, barWidth * (genre.percentage / 100), 4, 2, 2, "F")

        currentY += 14
      })

      currentY += 4

      // Alter ego
      addSectionTitle("Alter Ego", currentY)
      currentY += 7
      doc.setFillColor(...colors.panel)
      doc.setDrawColor(...colors.line)
      const alterBoxHeight = 28
      doc.roundedRect(margin, currentY, contentWidth, alterBoxHeight, 5, 5, "FD")
      doc.setTextColor(...colors.accent)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(15)
      doc.text(result.alterEgo.name, margin + 8, currentY + 10)
      doc.setTextColor(...colors.text)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(10)
      doc.text(wrapText(result.alterEgo.description, contentWidth - 16), margin + 8, currentY + 18)

      currentY += alterBoxHeight + 10

      // Stats strip
      addSectionTitle("Stats", currentY)
      currentY += 7
      const statBoxWidth = (contentWidth - 8) / 3
      const stats = [
        { label: "Tracks Analyzed", value: String(result.stats.totalTracks) },
        { label: "Avg. Popularity", value: String(result.stats.averagePopularity) },
        { label: "Diversity Score", value: `${result.stats.diversityScore}%` },
      ]

      stats.forEach((stat, index) => {
        const x = margin + index * (statBoxWidth + 4)
        doc.setFillColor(...colors.panel)
        doc.setDrawColor(...colors.line)
        doc.roundedRect(x, currentY, statBoxWidth, 18, 4, 4, "FD")
        doc.setTextColor(...colors.accent)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(14)
        doc.text(stat.value, x + statBoxWidth / 2, currentY + 8, { align: "center" })
        doc.setTextColor(...colors.muted)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.text(stat.label, x + statBoxWidth / 2, currentY + 14, { align: "center" })
      })

      doc.setTextColor(...colors.muted)
      doc.setFontSize(8)
      doc.text("Made with Moodify", pageWidth / 2, pageHeight - 10, { align: "center" })

      const filename = `moodify-${title.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}.pdf`
      doc.save(filename)

      toast.success("PDF exported!", {
        duration: 4000,
      })
    } catch (err) {
      console.error("Export failed:", err)
      toast.error("Failed to export PDF. Try again.")
    } finally {
      setIsExporting(false)
    }
  }

  const handleShare = async () => {
    try {
      if (!result) {
        toast.error("Result not loaded yet")
        return
      }

      // Try native share API first
      if (navigator.share) {
        await navigator.share({
          title: `My Spotify Personality - ${result.archetype}`,
          text: `I'm a ${result.archetype}. See what your music personality is!`,
          url: window.location.href,
        })
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href)
        alert("Link copied to clipboard!")
      }
    } catch (err) {
      console.error("Share failed:", err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" />
            <p className="text-lg text-muted-foreground">Generating your personality profile...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-6 max-w-2xl px-6">
            <h1 className="text-4xl font-bold">Oops, something went wrong</h1>
            <p className="text-lg text-muted-foreground">{error || "Could not generate your profile"}</p>
            <div className="flex gap-4 justify-center">
              <Button asChild>
                <Link href="/analyze">Try Again</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/">Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      <main className="flex-1 py-12">
        <div className="container mx-auto px-6">
          {/* Header */}
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-4xl font-bold">Your Spotify Personality</h1>
            <p className="text-lg text-muted-foreground">
              Share this card with your friends and compare your listening tastes
            </p>
            <div className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              Result source: {resultSource === "spotify" ? "Spotify data" : "demo fallback"}
            </div>
          </div>

          {/* Card Display */}
          <div className="flex justify-center mb-12">
            <div className="w-full max-w-2xl">
              <PersonalityCard result={result} />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-xl mx-auto">
            <Button
              onClick={handleExport}
              disabled={isExporting}
              size="lg"
              className="flex-1"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : isPro ? (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export as PDF
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export as PDF
                </>
              )}
            </Button>
            <Button
              onClick={handleShare}
              variant="outline"
              size="lg"
              className="flex-1"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Profile
            </Button>
          </div>

          {/* Back Link */}
          <div className="mt-12 text-center">
            <Button variant="ghost" asChild>
              <Link href="/analyze">← Analyze Another Profile</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
