import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { randomBytes } from "crypto"

function generateToken() {
  return randomBytes(8).toString("hex").toUpperCase()
}

export async function GET() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("empresas")
    .select(`
      id,
      nome,
      token,
      data_criacao,
      orcamentos (
        id,
        tipo,
        descricao,
        valor,
        status,
        data_criacao,
        data_aceite,
        observacao_cliente
      )
    `)
    .order("data_criacao", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  try {
    const { nome } = await request.json()

    if (!nome) {
      return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("empresas")
      .insert({
        nome,
        token: generateToken(),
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
