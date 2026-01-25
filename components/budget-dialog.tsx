"use client"

import React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Budget = {
  id: string
  tipo: string
  descricao: string
  valor: number
  status: string
}

type BudgetDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  companyId: string | null
  budget: Budget | null
}

const tipoOptions = [
  { value: "video", label: "Vídeo" },
  { value: "foto", label: "Foto" },
  { value: "acompanhamento", label: "Acompanhamento" },
  { value: "deslocamento", label: "Deslocamento" },
]

export function BudgetDialog({ open, onOpenChange, onSuccess, companyId, budget }: BudgetDialogProps) {
  const [tipo, setTipo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [valor, setValor] = useState("")
  const [status, setStatus] = useState("PENDENTE")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const isEditing = !!budget

  useEffect(() => {
    if (budget) {
      setTipo(budget.tipo)
      setDescricao(budget.descricao)
      setValor(budget.valor.toString())
      setStatus(budget.status)
    } else {
      setTipo("")
      setDescricao("")
      setValor("")
      setStatus("PENDENTE")
    }
    setError("")
  }, [budget, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!tipo) {
      setError("Tipo é obrigatório")
      return
    }

    if (!descricao.trim()) {
      setError("Descrição é obrigatória")
      return
    }

    const valorNum = parseFloat(valor.replace(",", "."))
    if (isNaN(valorNum) || valorNum <= 0) {
      setError("Valor inválido")
      return
    }

    setLoading(true)

    try {
      const url = isEditing 
        ? `/api/admin/orcamentos/${budget.id}` 
        : "/api/admin/orcamentos"
      
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          empresa_id: companyId,
          tipo,
          descricao: descricao.trim(), 
          valor: valorNum,
          status,
        }),
      })

      if (!response.ok) {
        throw new Error("Erro ao salvar orçamento")
      }

      onSuccess()
      onOpenChange(false)
    } catch {
      setError("Erro ao salvar orçamento. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Orçamento" : "Novo Orçamento"}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Atualize os dados do orçamento" 
              : "Preencha os dados para criar um novo orçamento"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo *</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {tipoOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição *</Label>
            <Textarea
              id="descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Detalhes do orçamento..."
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="valor">Valor (R$) *</Label>
            <Input
              id="valor"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="1500.00"
            />
          </div>
          {isEditing && (
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDENTE">Pendente</SelectItem>
                  <SelectItem value="ACEITO">Aceito</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : isEditing ? "Salvar" : "Criar Orçamento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
