"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CompanyDialog } from "@/components/company-dialog"
import { BudgetDialog } from "@/components/budget-dialog"
import { Skeleton } from "@/components/ui/skeleton"
import Link from "next/link"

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
  data_criacao: string
  orcamentos: Orcamento[]
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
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

export default function AdminDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false)
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [editingCompany, setEditingCompany] = useState<Empresa | null>(null)
  const [editingBudget, setEditingBudget] = useState<Orcamento | null>(null)
  const router = useRouter()

  const { data: empresas, mutate, isLoading } = useSWR<Empresa[]>(
    isAuthenticated ? "/api/admin/empresas" : null,
    fetcher
  )

  useEffect(() => {
    const auth = sessionStorage.getItem("admin_auth")
    if (auth !== "true") {
      router.push("/admin")
    } else {
      setIsAuthenticated(true)
    }
  }, [router])

  function handleLogout() {
    sessionStorage.removeItem("admin_auth")
    router.push("/admin")
  }

  function handleAddBudget(companyId: string) {
    setSelectedCompanyId(companyId)
    setEditingBudget(null)
    setBudgetDialogOpen(true)
  }

  function handleEditBudget(companyId: string, budget: Orcamento) {
    setSelectedCompanyId(companyId)
    setEditingBudget(budget)
    setBudgetDialogOpen(true)
  }

  function handleEditCompany(company: Empresa) {
    setEditingCompany(company)
    setCompanyDialogOpen(true)
  }

  function handleAddCompany() {
    setEditingCompany(null)
    setCompanyDialogOpen(true)
  }

  async function handleDeleteBudget(budgetId: string) {
    if (!confirm("Tem certeza que deseja excluir este orçamento?")) return
    
    await fetch(`/api/admin/orcamentos/${budgetId}`, { method: "DELETE" })
    mutate()
  }

  async function handleDeleteCompany(companyId: string) {
    if (!confirm("Tem certeza que deseja excluir esta empresa e todos os seus orçamentos?")) return
    
    await fetch(`/api/admin/empresas/${companyId}`, { method: "DELETE" })
    mutate()
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <main className="min-h-screen bg-muted/30 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie empresas e orçamentos</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAddCompany}>
              Nova Empresa
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Sair
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !empresas || empresas.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhuma empresa cadastrada. Clique em "Nova Empresa" para começar.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {empresas.map((empresa) => (
              <Card key={empresa.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">{empresa.nome}</CardTitle>
                      <CardDescription className="space-y-1">
                        <span className="block">
                          Token: <code className="bg-muted px-1 py-0.5 rounded text-xs">{empresa.token}</code>
                        </span>
                        <Link 
                          href={`/orcamento/${empresa.token}`} 
                          className="text-primary hover:underline text-sm"
                          target="_blank"
                        >
                          Ver como cliente
                        </Link>
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditCompany(empresa)}>
                        Editar
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteCompany(empresa.id)}>
                        Excluir
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Orçamentos</h3>
                    <Button variant="secondary" size="sm" onClick={() => handleAddBudget(empresa.id)}>
                      Adicionar Orçamento
                    </Button>
                  </div>
                  
                  {empresa.orcamentos.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum orçamento cadastrado.</p>
                  ) : (
                    <div className="border rounded-lg divide-y">
                      {empresa.orcamentos.map((orcamento) => (
                        <div key={orcamento.id} className="p-4 flex items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{tipoLabels[orcamento.tipo] || orcamento.tipo}</span>
                              {getStatusBadge(orcamento.status)}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{orcamento.descricao}</p>
                            {orcamento.observacao_cliente && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Obs. cliente: {orcamento.observacao_cliente}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-semibold whitespace-nowrap">
                              {formatCurrency(orcamento.valor)}
                            </span>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleEditBudget(empresa.id, orcamento)}
                              >
                                Editar
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleDeleteBudget(orcamento.id)}
                              >
                                Excluir
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <CompanyDialog 
        open={companyDialogOpen} 
        onOpenChange={setCompanyDialogOpen}
        onSuccess={() => mutate()}
        company={editingCompany}
      />

      <BudgetDialog
        open={budgetDialogOpen}
        onOpenChange={setBudgetDialogOpen}
        onSuccess={() => mutate()}
        companyId={selectedCompanyId}
        budget={editingBudget}
      />
    </main>
  )
}
