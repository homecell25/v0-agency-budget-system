import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")

  if (!token) {
    return NextResponse.json({ valid: false }, { status: 400 })
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("empresas")
    .select("id")
    .eq("token", token)
    .single()

  if (error || !data) {
    return NextResponse.json({ valid: false })
  }

  return NextResponse.json({ valid: true })
}
