import { useMemo } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { PurchaseForm } from "@/components/purchases/PurchaseForm"
import { PurchaseList } from "@/components/purchases/PurchaseList"
import { TVASummary } from "@/components/purchases/TVASummary"
import { usePurchases } from "@/hooks/usePurchases"
import { useCalculatorSettings } from "@/hooks/useCalculatorSettings"
import { calculateTVA } from "@/lib/utils/tax-calculator"
import { formatCurrency } from "@/lib/utils/formatters"

export function PurchasesPage() {
  const { purchases, addPurchase, removePurchase, totalHT, totalTVA } =
    usePurchases()
  const { settings } = useCalculatorSettings()

  const tvaBreakdown = useMemo(
    () =>
      calculateTVA(settings.activityType, settings.annualCA, purchases),
    [settings.activityType, settings.annualCA, purchases],
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
      {/* Left — purchases list */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Achats professionnels</CardTitle>
                <CardDescription>
                  {purchases.length} achat{purchases.length > 1 ? "s" : ""} —{" "}
                  {formatCurrency(totalHT + totalTVA)} TTC
                </CardDescription>
              </div>
              <PurchaseForm onAdd={addPurchase} />
            </div>
          </CardHeader>
          <CardContent>
            {purchases.length > 0 && (
              <>
                <div className="flex items-center gap-4 text-sm mb-4 p-3 bg-muted rounded-lg">
                  <div>
                    <span className="text-muted-foreground">Total HT : </span>
                    <span className="font-medium">{formatCurrency(totalHT)}</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <div>
                    <span className="text-muted-foreground">TVA : </span>
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {formatCurrency(totalTVA)}
                    </span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <div>
                    <span className="text-muted-foreground">Total TTC : </span>
                    <span className="font-medium">
                      {formatCurrency(totalHT + totalTVA)}
                    </span>
                  </div>
                </div>
                <Separator className="mb-4" />
              </>
            )}
            <PurchaseList purchases={purchases} onRemove={removePurchase} />
          </CardContent>
        </Card>
      </div>

      {/* Right — TVA summary */}
      <div>
        <TVASummary
          tvaBreakdown={tvaBreakdown}
          activityType={settings.activityType}
          annualCA={settings.annualCA}
          totalPurchasesHT={totalHT}
          totalTVADeductible={totalTVA}
        />
      </div>
    </div>
  )
}
