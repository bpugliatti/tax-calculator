import { useCallback, useMemo } from "react"
import { useLocalStorage } from "./useLocalStorage"
import type { Purchase } from "@/lib/types"

export function usePurchases() {
  const [purchases, setPurchases] = useLocalStorage<Purchase[]>("purchases", [])

  const addPurchase = useCallback(
    (purchase: Omit<Purchase, "id">) => {
      const newPurchase: Purchase = {
        ...purchase,
        id: crypto.randomUUID(),
      }
      setPurchases((prev) => [newPurchase, ...prev])
    },
    [setPurchases],
  )

  const removePurchase = useCallback(
    (id: string) => {
      setPurchases((prev) => prev.filter((p) => p.id !== id))
    },
    [setPurchases],
  )

  const totalHT = useMemo(
    () => purchases.reduce((sum, p) => sum + p.amountHT, 0),
    [purchases],
  )
  const totalTVA = useMemo(
    () => purchases.reduce((sum, p) => sum + p.amountHT * (p.tvaRate / 100), 0),
    [purchases],
  )
  const totalTTC = totalHT + totalTVA

  return {
    purchases,
    addPurchase,
    removePurchase,
    totalHT,
    totalTVA,
    totalTTC,
  }
}
