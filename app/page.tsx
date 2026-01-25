import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TokenForm } from "@/components/token-form"
import Image from "next/image"

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4 gap-8">
      <Image 
        src="/logo.png" 
        alt="Logo da Agência" 
        width={180} 
        height={60}
        className="object-contain"
        priority
      />
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Acesse seu Orçamento</CardTitle>
          <CardDescription>
            Insira o token recebido para visualizar seu orçamento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TokenForm />
        </CardContent>
      </Card>
    </main>
  )
}
