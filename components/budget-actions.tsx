"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type BudgetActionsProps = {
  orcamentoId: string
  token: string
}

export function BudgetActions({ orcamentoId, token }: BudgetActionsProps) {
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [observacao, setObservacao] = useState("")
  const router = useRouter()

  async function handleAccept() {
    setLoading(true)
    
    try {
      const response = await fetch("/api/orcamento/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orcamentoId,
          token,
          status: "ACEITO",
          observacao: observacao.trim() || null,
        }),
      })

      if (response.ok) {
        setDialogOpen(false)
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setDialogOpen(true)}>
        Aceitar Orçamento
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Aceitar Orçamento</DialogTitle>
            <DialogDescription>
              Você está prestes a aceitar este orçamento. Deseja adicionar alguma observação?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="observacao">Observação (opcional)</Label>
            <Textarea
              id="observacao"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Escreva aqui qualquer observação..."
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={handleAccept} disabled={loading}>
              {loading ? "Processando..." : "Confirmar Aceite"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
