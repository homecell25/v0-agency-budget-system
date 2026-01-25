import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { empresa_id, tipo, descricao, valor } = await request.json()

    if (!empresa_id || !tipo || !descricao || !valor) {
      return NextResponse.json({ error: "Campos obrigatórios faltando" }, { status: 400 })
    }

    const validTipos = ["video", "foto", "acompanhamento", "deslocamento"]
    if (!validTipos.includes(tipo)) {
      return NextResponse.json({ error: "Tipo inválido" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("orcamentos")
      .insert({
        empresa_id,
        tipo,
        descricao,
        valor,
        status: "PENDENTE",
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
