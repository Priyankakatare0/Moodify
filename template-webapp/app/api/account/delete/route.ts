import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error("[Delete Account] Authentication failed:", authError)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = user.id
    const adminClient = createAdminClient()

    const { error: disconnectError } = await adminClient
      .from("spotify_connections")
      .delete()
      .eq("user_id", userId)

    if (disconnectError) {
      console.error("[Delete Account] Failed to disconnect Spotify:", disconnectError)
    }

    try {
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId)

      if (deleteError) {
        console.error("[Delete Account] Supabase user deletion failed:", deleteError)
        return NextResponse.json(
          { error: "Failed to delete user account" },
          { status: 500 }
        )
      }
    } catch (deleteError) {
      console.error("[Delete Account] Exception during user deletion:", deleteError)
      return NextResponse.json(
        { error: "Failed to delete user account" },
        { status: 500 }
      )
    }

    await supabase.auth.signOut()

    return NextResponse.json({
      success: true,
      message: "Account deleted successfully",
    })
  } catch (error) {
    console.error("[Delete Account] Unexpected error:", error)
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    )
  }
}
