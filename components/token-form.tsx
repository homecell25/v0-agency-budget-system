"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function TokenForm() {
  const [token, setToken] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!token.trim()) {
      setError("Por favor, insira um token válido")
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/api/validate-token?token=${encodeURIComponent(token.trim())}`)
      const data = await response.json()

      if (data.valid) {
        router.push(`/orcamento/${token.trim()}`)
      } else {
        setError("Token inválido ou expirado")
      }
    } catch {
      setError("Erro ao validar token. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="token">Token de Acesso</Label>
        <Input
          id="token"
          type="text"
          placeholder="Digite seu token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="text-center font-mono"
        />
      </div>
      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Validando..." : "Acessar Orçamento"}
      </Button>
    </form>
  )
}
