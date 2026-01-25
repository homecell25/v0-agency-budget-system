"use client"

import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { MessageCircle } from "lucide-react"
import Image from "next/image"

export default function HomePage() {
  const [token, setToken] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const normalizedToken = useMemo(() => token.trim().toUpperCase(), [token])

  async function handleSubmit() {
    setError("")

    if (!normalizedToken) {
      setError("Por favor, insira um token válido")
      return
    }

    setLoading(true)
    try {
      const response = await fetch(
        `/api/validate-token?token=${encodeURIComponent(normalizedToken)}`
      )
      const data = await response.json()

      if (data?.valid) {
        router.push(`/orcamento/${normalizedToken}`)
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
    <main className="min-h-screen bg-neutral-900">
      {/* Status bar space */}
      <div className="h-12 bg-neutral-950" />

      {/* Header */}
      <div className="bg-neutral-950 px-6 pt-8 pb-6 border-b border-neutral-800">
        <div className="flex items-center justify-center mb-6">
          <div className="relative w-64 h-64">
            <Image
              src="/logo.png"
              alt="Viralize"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-neutral-100 text-center tracking-tight">
          Acesse seus Orçamentos
        </h1>
      </div>

      {/* Content */}
      <div className="px-4 py-8 max-w-md mx-auto">
        {/* Input section */}
        <div className="mb-6">
          <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-2 block px-1">
            Token de Acesso
          </label>
          
          <input
            type="text"
            inputMode="text"
            autoComplete="one-time-code"
            placeholder="A1B2C3D4"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="w-full h-12 px-4 rounded-xl bg-neutral-800 border border-neutral-700 text-base text-neutral-100 placeholder:text-neutral-500 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
          />

          <p className="text-xs text-neutral-400 mt-2 px-1">
            Cole o token recebido por e-mail
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-950 border border-red-900">
            <p className="text-sm text-red-400 text-center">
              {error}
            </p>
          </div>
        )}

        {/* Action button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !normalizedToken}
          className="w-full h-12 rounded-xl bg-orange-500 text-white text-base font-semibold active:bg-orange-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Verificando..." : "Continuar"}
        </button>

        {/* Help section */}
        <div className="mt-10 pt-6 border-t border-neutral-800">
          <div className="space-y-2 mb-4">
            <p className="text-sm text-neutral-400">
              • Verifique sua caixa de entrada e spam
            </p>
            <p className="text-sm text-neutral-400">
              • Tokens são válidos por 30 dias
            </p>
          </div>

          {/* Contact button */}
          <a
            href="https://wa.me/5551999999999"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 h-11 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-300 text-sm font-medium active:bg-neutral-750 transition-colors"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2} />
            Falar no WhatsApp
          </a>
        </div>
      </div>
    </main>
  )
}
