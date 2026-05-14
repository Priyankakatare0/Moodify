"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Check, Sparkles, Loader2, X } from "lucide-react"
import { useSubscription } from "@/contexts/subscription-context"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

const PLANS = {
  free: {
    name: "Free",
    price: "$0",
    description: "Perfect for exploring",
    features: [
      "Personality analysis",
      "Beautiful result card",
      "Mood spectrum breakdown",
      "Genre DNA pie chart",
      "Standard PDF export",
      "Share your profile link",
    ],
  },
  pro: {
    name: "Pro",
    price: "$4.99",
    period: "/month",
    description: "Everything to share in style",
    features: [
      "All Free features",
      "High-quality PDF export",
      "No watermark",
      "Custom color themes (coming soon)",
      "Historical tracking",
      "Priority support",
    ],
  },
}

export default function UpgradePage() {
  const { isPro, upgradeToPro, downgradeToFree, isLoading: subLoading } = useSubscription()
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentStep, setPaymentStep] = useState<"form" | "processing" | "success">("form")
  const [cardNumber, setCardNumber] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [cardCVC, setCardCVC] = useState("")

  const handleUpgrade = async () => {
    if (!user) {
      router.push("/auth/signup?returnUrl=/upgrade")
      return
    }

    // Open payment modal instead of directly upgrading
    setShowPaymentModal(true)
    setPaymentStep("form")
    setCardNumber("")
    setCardExpiry("")
    setCardCVC("")
  }

  const handlePaymentSubmit = async () => {
    // Validate card details
    if (!cardNumber || !cardExpiry || !cardCVC) {
      toast.error("Please fill in all card details")
      return
    }

    try {
      setPaymentStep("processing")

      // Simulate payment processing (2 seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Simulate payment success
      setPaymentStep("success")

      // Show success for 1 second
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Upgrade subscription
      await upgradeToPro()
      
      toast.success("Welcome to Pro! 🎉 Enjoy high-res exports.", {
        duration: 5000,
      })

      // Close modal and redirect
      setShowPaymentModal(false)
      router.push("/upgrade/success")
    } catch (error) {
      console.error("Payment failed:", error)
      setPaymentStep("form")
      toast.error("Payment failed. Please try again.")
    }
  }

  const handleDowngrade = async () => {
    try {
      setIsProcessing(true)
      await downgradeToFree()
      toast.success("You've been downgraded to Free.", {
        duration: 5000,
      })
    } catch (error) {
      console.error("Downgrade failed:", error)
      toast.error("Downgrade failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const isLoading = authLoading || subLoading

  if (!isLoading && !user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center space-y-6 max-w-2xl">
            <h1 className="text-4xl font-bold">Sign in to upgrade</h1>
            <p className="text-lg text-muted-foreground">
              Create an account to unlock Pro features and export high-res personality cards.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button size="lg" asChild>
                <Link href="/auth/signup">Create Account</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Pro member view
  if (isPro && !isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <main className="flex-1 py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <div className="text-center space-y-4 mb-12">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h1 className="text-5xl font-bold">You&apos;re a Pro member!</h1>
              <p className="text-lg text-muted-foreground">
                Thank you for upgrading. Enjoy unlimited high-res exports and all Pro features.
              </p>
            </div>

            {/* Pro Badge Card */}
            <div className="rounded-xl border-2 border-primary bg-gradient-to-br from-primary/10 to-card p-8 space-y-6 mb-12">
              <div className="space-y-2">
                <p className="text-sm text-primary font-medium">Current Plan</p>
                <h2 className="text-3xl font-bold">Moodify Pro</h2>
              </div>
              <div className="space-y-3">
                {PLANS.pro.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/analyze">Back to Analyzer</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleDowngrade}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Downgrading...
                  </>
                ) : (
                  "Downgrade to Free"
                )}
              </Button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Free user upgrade view
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-xl border border-border max-w-md w-full p-8 space-y-6">
            {paymentStep === "form" && (
              <>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Upgrade to Pro</h2>
                  <p className="text-muted-foreground">
                    $4.99/month • Cancel anytime
                  </p>
                </div>

                {/* Card Details Form */}
                <div className="space-y-4">
                  {/* Card Number */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Card Number</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\s/g, "").slice(0, 16)
                        const formatted = value.replace(/(\d{4})/g, "$1 ").trim()
                        setCardNumber(formatted)
                      }}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background/50 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  {/* Expiry & CVC */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Expiry</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "").slice(0, 4)
                          const formatted =
                            value.length >= 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value
                          setCardExpiry(formatted)
                        }}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background/50 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">CVC</label>
                      <input
                        type="text"
                        placeholder="123"
                        value={cardCVC}
                        onChange={(e) => setCardCVC(e.target.value.replace(/\D/g, "").slice(0, 3))}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background/50 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>

                {/* Demo Note */}
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">
                    💳 <span className="text-primary font-medium">Demo Mode</span> — Use any card number. No actual payment.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowPaymentModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handlePaymentSubmit}
                    className="flex-1"
                    disabled={!cardNumber || !cardExpiry || !cardCVC}
                  >
                    Pay $4.99
                  </Button>
                </div>
              </>
            )}

            {paymentStep === "processing" && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="font-semibold">Processing Payment</h3>
                  <p className="text-sm text-muted-foreground">Please wait...</p>
                </div>
              </div>
            )}

            {paymentStep === "success" && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="font-semibold text-green-500">Payment Successful!</h3>
                  <p className="text-sm text-muted-foreground">Redirecting...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="flex-1 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center space-y-4 mb-16 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Simple, transparent pricing
            </div>
            <h1 className="text-5xl font-bold">Upgrade to Pro</h1>
            <p className="text-lg text-muted-foreground">
              Export beautiful personality cards as polished PDFs and unlock all Pro features.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
            {/* Free Plan */}
            <div className="rounded-xl border border-border bg-card p-8 space-y-8 opacity-75">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">{PLANS.free.name}</h2>
                <p className="text-sm text-muted-foreground">{PLANS.free.description}</p>
              </div>

              <div className="space-y-1">
                <div className="text-4xl font-bold">{PLANS.free.price}</div>
                <p className="text-xs text-muted-foreground">Forever free</p>
              </div>

              <div className="space-y-3">
                {PLANS.free.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button size="lg" variant="outline" disabled className="w-full">
                Your current plan
              </Button>
            </div>

            {/* Pro Plan */}
            <div className="rounded-xl border-2 border-primary bg-gradient-to-br from-primary/10 to-card p-8 space-y-8 scale-105 origin-center">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium">
                  Most Popular
                </div>
                <h2 className="text-3xl font-bold">{PLANS.pro.name}</h2>
                <p className="text-sm text-muted-foreground">{PLANS.pro.description}</p>
              </div>

              <div className="space-y-1">
                <div className="text-4xl font-bold">
                  {PLANS.pro.price}
                  <span className="text-lg text-muted-foreground">{PLANS.pro.period}</span>
                </div>
                <p className="text-xs text-muted-foreground">Cancel anytime</p>
              </div>

              <div className="space-y-3">
                {PLANS.pro.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleUpgrade}
                disabled={isProcessing}
                size="lg"
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Upgrade to Pro"
                )}
              </Button>
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-12">FAQ</h3>
            <div className="grid gap-8">
              {[
                {
                  q: "Can I cancel anytime?",
                  a: "Yes! Cancel your Pro subscription anytime from your profile with no questions asked.",
                },
                {
                  q: "Will I lose my results if I downgrade?",
                  a: "No, your personality results stay forever. You just lose access to Pro export features.",
                },
                {
                  q: "What's included in the PDF export?",
                  a: "A polished PDF version of your personality card—easy to download, print, and share.",
                },
                {
                  q: "Is this real payment?",
                  a: "Nope! This is a demo. Click upgrade to see how the Pro flow works. No actual charges.",
                },
              ].map((item) => (
                <div key={item.q} className="space-y-2">
                  <h4 className="font-semibold">{item.q}</h4>
                  <p className="text-muted-foreground text-sm">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Link */}
          <div className="mt-16 text-center">
            <Button variant="ghost" asChild>
              <Link href="/analyze">← Back to Analyzer</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
