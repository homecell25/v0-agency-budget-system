import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BudgetActions } from "@/components/budget-actions"

type Orcamento = {
  id: string
  tipo: string
  descricao: string
  valor: number
  status: string
  data_criacao: string
  data_aceite: string | null
  observacao_cliente: string | null
}

type Empresa = {
  id: string
  nome: string
  token: string
  orcamentos: Orcamento[]
}

const tipoLabels: Record<string, string> = {
  video: "Vídeo",
  foto: "Foto",
  acompanhamento: "Acompanhamento",
  deslocamento: "Deslocamento",
}

function getStatusBadge(status: string) {
  const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDENTE: { label: "Pendente", variant: "secondary" },
    ACEITO: { label: "Aceito", variant: "default" },
  }
  const s = statusMap[status] || { label: status, variant: "outline" }
  return <Badge variant={s.variant}>{s.label}</Badge>
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date))
}

export default async function OrcamentoPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = await createClient()

  const { data: empresa, error } = await supabase
    .from("empresas")
    .select(`
      id,
      nome,
      token,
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
    .eq("token", token)
    .single()

  if (error || !empresa) {
    notFound()
  }

  const typedEmpresa = empresa as Empresa

  return (
    <main className="min-h-screen bg-muted/30 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{typedEmpresa.nome}</CardTitle>
            <CardDescription>
              Visualize e gerencie seus orçamentos
            </CardDescription>
          </CardHeader>
        </Card>

        <h2 className="text-xl font-semibold">Seus Orçamentos</h2>

        {typedEmpresa.orcamentos.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhum orçamento disponível no momento.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {typedEmpresa.orcamentos.map((orcamento) => (
              <Card key={orcamento.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">
                        {tipoLabels[orcamento.tipo] || orcamento.tipo}
                      </CardTitle>
                      <CardDescription>
                        Criado em {formatDate(orcamento.data_criacao)}
                        {orcamento.data_aceite && (
                          <span className="block">
                            Aceito em {formatDate(orcamento.data_aceite)}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    {getStatusBadge(orcamento.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {orcamento.descricao}
                  </p>
                  {orcamento.observacao_cliente && (
                    <div className="bg-muted p-3 rounded-md">
                      <p className="text-xs text-muted-foreground mb-1">Sua observação:</p>
                      <p className="text-sm">{orcamento.observacao_cliente}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {formatCurrency(orcamento.valor)}
                    </span>
                    {orcamento.status === "PENDENTE" && (
                      <BudgetActions orcamentoId={orcamento.id} token={token} />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
