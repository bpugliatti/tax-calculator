import { useMemo } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ActivityTypeSelect } from "@/components/calculator/ActivityTypeSelect"
import { CAInputSection } from "@/components/calculator/CAInputSection"
import { OptionsPanel } from "@/components/calculator/OptionsPanel"
import { TaxResultCards } from "@/components/calculator/TaxResultCards"
import { useCalculatorSettings } from "@/hooks/useCalculatorSettings"
import { calculateTaxes } from "@/lib/utils/tax-calculator"
import type { ActivityType } from "@/lib/types"

export function CalculatorPage() {
  const { settings, updateSettings } = useCalculatorSettings()

  const breakdown = useMemo(
    () => calculateTaxes(settings),
    [settings],
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
      {/* Left panel — inputs */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Paramètres</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <ActivityTypeSelect
            value={settings.activityType}
            onChange={(v: ActivityType) => updateSettings({ activityType: v })}
          />
          <Separator />
          <CAInputSection
            annualCA={settings.annualCA}
            onChange={(annualCA) => updateSettings({ annualCA })}
          />
          <Separator />
          <OptionsPanel settings={settings} onUpdate={updateSettings} />
        </CardContent>
      </Card>

      {/* Right panel — results */}
      <div>
        <TaxResultCards breakdown={breakdown} activityType={settings.activityType} />
      </div>
    </div>
  )
}
