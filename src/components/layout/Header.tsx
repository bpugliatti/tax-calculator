import { CalculatorIcon } from "lucide-react"

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="flex items-center justify-center size-8 rounded-lg bg-primary text-primary-foreground">
          <CalculatorIcon className="size-4" />
        </div>
        <div>
          <h1 className="text-base font-semibold leading-none">
            Calculateur Micro-Entreprise
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Taux 2026 — Régime micro-entrepreneur français
          </p>
        </div>
      </div>
    </header>
  )
}
