import { useCallback } from "react"
import { useLocalStorage } from "./useLocalStorage"
import type { CalculatorSettings } from "@/lib/types"

const DEFAULT_SETTINGS: CalculatorSettings = {
  activityType: "services_bic",
  annualCA: 0,
  useACRE: false,
  useVersementLiberatoire: false,
  familyParts: 1,
  otherIncome: 0,
}

export function useCalculatorSettings() {
  const [settings, setSettings] = useLocalStorage<CalculatorSettings>(
    "calculator-settings",
    DEFAULT_SETTINGS,
  )

  const updateSettings = useCallback((updates: Partial<CalculatorSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }))
  }, [setSettings])

  return { settings, updateSettings }
}
