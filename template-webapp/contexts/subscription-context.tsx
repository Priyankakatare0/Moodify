"use client"

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react"
import { supabase } from "@/lib/supabase/client"

export type Tier = "free" | "pro"

export type Subscription = {
  id: string
  user_id: string
  tier: Tier
  created_at: string
  updated_at: string
}

type SubscriptionContextType = {
  subscription: Subscription | null
  isLoading: boolean
  isPro: boolean
  tier: Tier
  upgradeToPro: () => Promise<Subscription>
  downgradeToFree: () => Promise<Subscription>
  refresh: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextType>({
  subscription: null,
  isLoading: true,
  isPro: false,
  tier: "free",
  upgradeToPro: async () => {
    throw new Error("SubscriptionContext not initialized")
  },
  downgradeToFree: async () => {
    throw new Error("SubscriptionContext not initialized")
  },
  refresh: async () => {},
})

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchSubscription = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setSubscription(null)
        setIsLoading(false)
        return
      }

      // Fetch subscription via server API route (respects RLS and auth session)
      const response = await fetch("/api/subscription", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[SubscriptionContext] Fetch error:", error)
        setSubscription(null)
        setIsLoading(false)
        return
      }

      const { subscription } = await response.json()
      setSubscription(subscription as Subscription)
      setIsLoading(false)
    } catch (error) {
      console.error("[SubscriptionContext] Fetch error:", error)
      setSubscription(null)
      setIsLoading(false)
    }
  }, [])

  const refresh = useCallback(async () => {
    setIsLoading(true)
    await fetchSubscription()
  }, [fetchSubscription])

  const upgradeToPro = useCallback(async () => {
    try {
      const response = await fetch("/api/subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tier: "pro" }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[SubscriptionContext] Upgrade error:", error)
        throw new Error(error.error || "Failed to upgrade")
      }

      const { subscription: updatedSubscription } = await response.json()
      setSubscription(updatedSubscription as Subscription)
      setIsLoading(false)
      return updatedSubscription as Subscription
    } catch (error) {
      console.error("[SubscriptionContext] Upgrade error:", error)
      setIsLoading(false)
      throw error
    }
  }, [])

  const downgradeToFree = useCallback(async () => {
    try {
      const response = await fetch("/api/subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tier: "free" }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("[SubscriptionContext] Downgrade error:", error)
        throw new Error(error.error || "Failed to downgrade")
      }

      const { subscription: updatedSubscription } = await response.json()
      setSubscription(updatedSubscription as Subscription)
      setIsLoading(false)
      return updatedSubscription as Subscription
    } catch (error) {
      console.error("[SubscriptionContext] Downgrade error:", error)
      setIsLoading(false)
      throw error
    }
  }, [])

  useEffect(() => {
    const initialize = () => {
      window.setTimeout(() => {
        void fetchSubscription()
      }, 0)
    }

    initialize()

    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await fetchSubscription()
      } else {
        setSubscription(null)
        setIsLoading(false)
      }
    })

    return () => {
      authSubscription.unsubscribe()
    }
  }, [fetchSubscription])

  // Compute derived values
  const isPro = subscription?.tier === "pro"
  const tier = subscription?.tier ?? "free"

  return (
    <SubscriptionContext.Provider value={{ subscription, isLoading, isPro, tier, upgradeToPro, downgradeToFree, refresh }}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription() {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error("useSubscription must be used within a SubscriptionProvider")
  }
  return context
}
