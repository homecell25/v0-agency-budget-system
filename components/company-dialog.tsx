"use client"

import React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type Company = {
  id: string
  nome: string
  token: string
}

type CompanyDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  company: Company | null
}

export function CompanyDialog({ open, onOpenChange, onSuccess, company }: CompanyDialogProps) {
  const [nome, setNome] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const isEditing = !!company

  useEffect(() => {
    if (company) {
      setNome(company.nome)
    } else {
      setNome("")
    }
    setError("")
  }, [company, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    if (!nome.trim()) {
      setError("Nome é obrigatório")
      return
    }

    setLoading(true)

    try {
      const url = isEditing 
        ? `/api/admin/empresas/${company.id}` 
        : "/api/admin/empresas"
      
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nome.trim() }),
      })

      if (!response.ok) {
        throw new Error("Erro ao salvar empresa")
      }

      onSuccess()
      onOpenChange(false)
    } catch {
      setError("Erro ao salvar empresa. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Empresa" : "Nova Empresa"}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Atualize os dados da empresa" 
              : "Preencha os dados para cadastrar uma nova empresa. Um token de acesso será gerado automaticamente."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome da Empresa *</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome da empresa"
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : isEditing ? "Salvar" : "Criar Empresa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
