import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2Icon, PackageIcon } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/utils/formatters"
import { PURCHASE_CATEGORIES } from "@/lib/constants/tax-rates"
import type { Purchase } from "@/lib/types"

interface PurchaseListProps {
  purchases: Purchase[]
  onRemove: (id: string) => void
}

export function PurchaseList({ purchases, onRemove }: PurchaseListProps) {
  if (purchases.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <PackageIcon className="size-12 mx-auto mb-3 opacity-30" />
        <p>Aucun achat enregistré</p>
        <p className="text-sm mt-1">
          Ajoutez vos achats professionnels pour suivre votre TVA déductible
        </p>
      </div>
    )
  }

  return (
    <div className="divide-y">
      {purchases.map((purchase) => (
        <PurchaseRow key={purchase.id} purchase={purchase} onRemove={onRemove} />
      ))}
    </div>
  )
}

interface PurchaseRowProps {
  purchase: Purchase
  onRemove: (id: string) => void
}

function PurchaseRow({ purchase, onRemove }: PurchaseRowProps) {
  const tvaAmount = purchase.amountHT * (purchase.tvaRate / 100)
  const ttc = purchase.amountHT + tvaAmount

  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm truncate">{purchase.description}</span>
          <Badge variant="outline" className="text-xs shrink-0">
            {PURCHASE_CATEGORIES[purchase.category]}
          </Badge>
          {purchase.tvaRate > 0 && (
            <Badge variant="secondary" className="text-xs shrink-0">
              TVA {purchase.tvaRate} %
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
          <span>{formatDate(purchase.date)}</span>
          <span>HT: {formatCurrency(purchase.amountHT)}</span>
          {purchase.tvaRate > 0 && (
            <span className="text-blue-600 dark:text-blue-400">
              TVA: {formatCurrency(tvaAmount)}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="font-semibold text-sm">{formatCurrency(ttc)} TTC</div>
        <Button
          size="icon"
          variant="ghost"
          className="size-7 text-muted-foreground hover:text-destructive"
          onClick={() => onRemove(purchase.id)}
        >
          <Trash2Icon className="size-3.5" />
          <span className="sr-only">Supprimer</span>
        </Button>
      </div>
    </div>
  )
}
