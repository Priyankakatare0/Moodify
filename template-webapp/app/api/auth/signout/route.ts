import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const adminClient = createAdminClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    await adminClient.from("spotify_connections").delete().eq("user_id", user.id)
  }

  // Sign out on the server side - this properly clears cookies
  await supabase.auth.signOut()

  // Redirect to home page
  return NextResponse.redirect(new URL("/", request.url))
}
