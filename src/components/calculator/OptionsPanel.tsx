import type { ReactNode } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { InfoIcon } from "lucide-react"
import { VERSEMENT_LIB_INCOME_THRESHOLD } from "@/lib/constants/tax-rates"
import { formatCurrency } from "@/lib/utils/formatters"
import type { CalculatorSettings } from "@/lib/types"

interface OptionsPanelProps {
  settings: CalculatorSettings
  onUpdate: (updates: Partial<CalculatorSettings>) => void
}

export function OptionsPanel({ settings, onUpdate }: OptionsPanelProps) {
  return (
    <div className="space-y-4">
      <SwitchOption
        id="acre"
        label="ACRE"
        description="Aide à la Création et Reprise d'Entreprise — cotisations réduites de 50 % pendant 4 trimestres"
        checked={settings.useACRE}
        onCheckedChange={(v) => onUpdate({ useACRE: v })}
      />

      <SwitchOption
        id="versement-lib"
        label="Versement libératoire"
        description={`Option permettant de payer l'impôt sur le CA brut. Réservé aux revenus N-2 < ${formatCurrency(VERSEMENT_LIB_INCOME_THRESHOLD)} / part`}
        checked={settings.useVersementLiberatoire}
        onCheckedChange={(v) => onUpdate({ useVersementLiberatoire: v })}
      />

      {!settings.useVersementLiberatoire && (
        <>
          <LabeledField
            htmlFor="family-parts"
            label="Parts fiscales (quotient familial)"
            tooltip="1 part = célibataire, 2 parts = couple, +0.5 par enfant"
          >
            <Input
              id="family-parts"
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={settings.familyParts}
              onChange={(e) =>
                onUpdate({ familyParts: parseFloat(e.target.value) || 1 })
              }
              className="w-32"
            />
          </LabeledField>

          <LabeledField
            htmlFor="other-income"
            label="Autres revenus annuels (foyer)"
            tooltip="Salaires, pensions, etc. pour le calcul du barème IR du foyer"
          >
            <div className="relative w-48">
              <Input
                id="other-income"
                type="number"
                min="0"
                step="1000"
                value={settings.otherIncome || ""}
                onChange={(e) =>
                  onUpdate({ otherIncome: parseFloat(e.target.value) || 0 })
                }
                placeholder="0"
                className="pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                €
              </span>
            </div>
          </LabeledField>
        </>
      )}
    </div>
  )
}

// --- Sub-components ---

interface LabeledFieldProps {
  htmlFor: string
  label: string
  tooltip: string
  children: ReactNode
}

function LabeledField({ htmlFor, label, tooltip, children }: LabeledFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        <Label htmlFor={htmlFor}>{label}</Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <InfoIcon className="size-3.5 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent>
            <p>{tooltip}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      {children}
    </div>
  )
}

interface SwitchOptionProps {
  id: string
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

function SwitchOption({ id, label, description, checked, onCheckedChange }: SwitchOptionProps) {
  return (
    <div className="flex items-start gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <div className="space-y-0.5">
        <Label htmlFor={id} className="cursor-pointer">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
