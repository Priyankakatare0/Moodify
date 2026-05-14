import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Check, Sparkles, Zap, Shield, Users, Music2, Palette, Download } from "lucide-react"

export default function HomePage() {
  const features = [
    {
      icon: Zap,
      title: "Connect Your Music",
      description: "Link your listening history and instantly see a taste profile built around you.",
    },
    {
      icon: Shield,
      title: "Find Your Archetype",
      description: "Discover the kind of listener you are with a result that feels personal and memorable.",
    },
    {
      icon: Users,
      title: "See Your Mood Range",
      description: "Understand the emotional shape of your taste, from calm and reflective to high energy.",
    },
    {
      icon: Sparkles,
      title: "Share Your Story",
      description: "Turn your results into a polished card people will want to post and compare.",
    },
  ]

  const galleryCards = [
    {
      title: "Listening Archetype",
      value: "Late-Night Curator",
      detail: "You find niche tracks before they trend and organize moods like a ritual.",
    },
    {
      title: "Mood Spectrum",
      value: "Dreamy • Introspective • Hypnotic",
      detail: "Your taste leans cinematic, reflective, and emotionally layered.",
    },
    {
      title: "Alter Ego",
      value: "The Velvet Analyst",
      detail: "A persona that blends taste precision, calm intensity, and underground instincts.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[80vh] flex items-center">
        <div className="container mx-auto px-6 py-16">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Your music taste, turned into a shareable personality story
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-tight">
              Discover the personality hiding in your music
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground font-light leading-relaxed max-w-2xl mx-auto">
              Get a beautifully designed result card that reveals your listener type, mood range,
              genre DNA, and alter ego in a format made for sharing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" className="px-8 py-6 text-lg" asChild>
                <Link href="/analyze">Reveal My Profile</Link>
              </Button>
              <Button size="lg" variant="outline" className="px-8 py-6 text-lg" asChild>
                <Link href="/results/demo-curator">View Example Card</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="container mx-auto px-6 py-10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {galleryCards.map((card) => (
            <div key={card.title} className="rounded-xl border border-border bg-card p-6 space-y-3">
              <div className="text-sm text-primary font-medium">{card.title}</div>
              <div className="text-2xl font-semibold">{card.value}</div>
              <p className="text-muted-foreground text-sm leading-relaxed">{card.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-24 bg-secondary/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">What you get back</h2>
          <p className="text-center text-muted-foreground mb-16 text-lg max-w-2xl mx-auto">
            A playful result that feels personal, easy to understand, and worth sharing with friends.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-4 p-6 rounded-xl bg-card border border-border">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="container mx-auto px-6 py-24">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-4xl font-bold">How it feels</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {["Fast setup", "Personal result", "Beautiful card", "Easy sharing", "Clear insights", "Fun to compare"].map((tech) => (
              <div key={tech} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary border border-border">
                <Check className="w-4 h-4 text-primary" />
                <span className="font-medium">{tech}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-24">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-4xl font-bold">Ready to reveal your taste story?</h2>
          <p className="text-lg text-muted-foreground">
            Sign in and turn your listening history into a card people will want to share.
          </p>
          <Button size="lg" className="px-8 py-6 text-lg" asChild>
            <Link href="/analyze">Start My Reveal</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
