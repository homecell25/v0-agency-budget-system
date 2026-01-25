import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { BudgetActions } from "@/components/budget-actions"
import { FileText, CheckCircle2, Clock } from "lucide-react"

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

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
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

  const pendentes = typedEmpresa.orcamentos.filter(o => o.status === "PENDENTE")
  const aceitos = typedEmpresa.orcamentos.filter(o => o.status === "ACEITO")

  return (
    <main className="min-h-screen bg-neutral-50">
      {/* Status bar space */}
      <div className="h-12 bg-white" />

      {/* Header */}
      <div className="bg-white px-6 pt-3 pb-6 border-b border-neutral-200">
        <h1 className="text-3xl font-bold text-neutral-900 tracking-tight mb-1">
          Orçamentos
        </h1>
        <p className="text-base text-neutral-500">
          {typedEmpresa.nome}
        </p>
      </div>

      {/* Content */}
      <div className="px-4 py-6 max-w-2xl mx-auto">
        {typedEmpresa.orcamentos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-neutral-400" strokeWidth={1.5} />
            </div>
            <p className="text-neutral-500">
              Nenhum orçamento disponível
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pendentes */}
            {pendentes.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3 px-2">
                  Aguardando Resposta
                </h2>
                <div className="space-y-3">
                  {pendentes.map((orcamento) => (
                    <div
                      key={orcamento.id}
                      className="bg-white rounded-2xl shadow-sm overflow-hidden"
                    >
                      <div className="p-4">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="text-base font-semibold text-neutral-900 mb-0.5">
                              {tipoLabels[orcamento.tipo] || orcamento.tipo}
                            </h3>
                            <p className="text-xs text-neutral-500">
                              {formatDate(orcamento.data_criacao)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-orange-50">
                            <Clock className="w-3 h-3 text-orange-600" strokeWidth={2.5} />
                            <span className="text-xs font-medium text-orange-600">Pendente</span>
                          </div>
                        </div>

                        {/* Descrição */}
                        <p className="text-sm text-neutral-700 leading-relaxed mb-4">
                          {orcamento.descricao}
                        </p>

                        {/* Observação */}
                        {orcamento.observacao_cliente && (
                          <div className="mb-4 p-3 rounded-xl bg-neutral-50">
                            <p className="text-xs font-medium text-neutral-500 mb-1">
                              Sua observação
                            </p>
                            <p className="text-sm text-neutral-700">
                              {orcamento.observacao_cliente}
                            </p>
                          </div>
                        )}

                        {/* Valor */}
                        <div className="pt-3 border-t border-neutral-100 mb-3">
                          <p className="text-2xl font-bold text-neutral-900">
                            {formatCurrency(orcamento.valor)}
                          </p>
                        </div>

                        {/* Actions */}
                        <BudgetActions orcamentoId={orcamento.id} token={token} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Aceitos */}
            {aceitos.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3 px-2">
                  Aceitos
                </h2>
                <div className="space-y-3">
                  {aceitos.map((orcamento) => (
                    <div
                      key={orcamento.id}
                      className="bg-white rounded-2xl shadow-sm overflow-hidden"
                    >
                      <div className="p-4">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="text-base font-semibold text-neutral-900 mb-0.5">
                              {tipoLabels[orcamento.tipo] || orcamento.tipo}
                            </h3>
                            <p className="text-xs text-neutral-500">
                              Aceito em {formatDate(orcamento.data_aceite!)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-50">
                            <CheckCircle2 className="w-3 h-3 text-green-600" strokeWidth={2.5} />
                            <span className="text-xs font-medium text-green-600">Aceito</span>
                          </div>
                        </div>

                        {/* Descrição */}
                        <p className="text-sm text-neutral-700 leading-relaxed mb-4">
                          {orcamento.descricao}
                        </p>

                        {/* Observação */}
                        {orcamento.observacao_cliente && (
                          <div className="mb-4 p-3 rounded-xl bg-neutral-50">
                            <p className="text-xs font-medium text-neutral-500 mb-1">
                              Sua observação
                            </p>
                            <p className="text-sm text-neutral-700">
                              {orcamento.observacao_cliente}
                            </p>
                          </div>
                        )}

                        {/* Valor */}
                        <div className="pt-3 border-t border-neutral-100">
                          <p className="text-2xl font-bold text-neutral-900">
                            {formatCurrency(orcamento.valor)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
