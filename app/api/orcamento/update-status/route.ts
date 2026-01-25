import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { orcamentoId, status, token, observacao } = await request.json()

    if (!orcamentoId || !status || !token) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    if (status !== "ACEITO") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const supabase = await createClient()

    // Verify the token belongs to the company that owns this budget
    const { data: empresa } = await supabase
      .from("empresas")
      .select("id")
      .eq("token", token)
      .single()

    if (!empresa) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 })
    }

    // Update only if the budget belongs to this company and is pending
    const updateData: Record<string, unknown> = { 
      status: "ACEITO",
      data_aceite: new Date().toISOString()
    }
    
    if (observacao) {
      updateData.observacao_cliente = observacao
    }

    const { error } = await supabase
      .from("orcamentos")
      .update(updateData)
      .eq("id", orcamentoId)
      .eq("empresa_id", empresa.id)
      .eq("status", "PENDENTE")

    if (error) {
      return NextResponse.json({ error: "Update failed" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
