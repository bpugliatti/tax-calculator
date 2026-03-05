import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { parseNumberInput } from "@/lib/utils/formatters"

interface CAInputSectionProps {
  annualCA: number
  onChange: (annualCA: number) => void
}

type InputMode = "annual" | "monthly"

export function CAInputSection({ annualCA, onChange }: CAInputSectionProps) {
  const [mode, setMode] = useState<InputMode>("annual")
  const [rawValue, setRawValue] = useState(
    annualCA > 0 ? String(annualCA) : "",
  )

  const handleChange = (value: string) => {
    setRawValue(value)
    const parsed = parseNumberInput(value)
    onChange(mode === "monthly" ? parsed * 12 : parsed)
  }

  const handleModeSwitch = (newMode: InputMode) => {
    setMode(newMode)
    if (annualCA > 0) {
      setRawValue(
        newMode === "monthly"
          ? String(Math.round(annualCA / 12))
          : String(annualCA),
      )
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="ca-input">Chiffre d'affaires</Label>
        <div className="flex gap-1">
          <Button
            type="button"
            size="sm"
            variant={mode === "annual" ? "default" : "outline"}
            onClick={() => handleModeSwitch("annual")}
            className="h-6 px-2 text-xs"
          >
            Annuel
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "monthly" ? "default" : "outline"}
            onClick={() => handleModeSwitch("monthly")}
            className="h-6 px-2 text-xs"
          >
            Mensuel
          </Button>
        </div>
      </div>
      <div className="relative">
        <Input
          id="ca-input"
          type="number"
          min="0"
          step="100"
          value={rawValue}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={mode === "annual" ? "ex: 50000" : "ex: 4166"}
          className="pr-8"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
          €
        </span>
      </div>
      {mode === "monthly" && annualCA > 0 && (
        <p className="text-xs text-muted-foreground">
          Soit{" "}
          <Badge variant="secondary" className="text-xs">
            {annualCA.toLocaleString("fr-FR")} € / an
          </Badge>
        </p>
      )}
    </div>
  )
}
