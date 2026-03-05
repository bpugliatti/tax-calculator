import {
  ACTIVITY_CONFIGS,
  ACRE_REDUCTION,
  IR_BRACKETS,
  MIN_ABATTEMENT_IR,
} from "@/lib/constants/tax-rates"
import type {
  ActivityConfig,
  ActivityType,
  CalculatorSettings,
  Purchase,
  TaxBreakdown,
  ThresholdField,
  TVABreakdown,
} from "@/lib/types"

// --- Private helpers ---

interface CotisationsResult {
  cotisationsSociales: number
  rate: number
}

function calculateCotisations(
  annualCA: number,
  config: ActivityConfig,
  useACRE: boolean,
): CotisationsResult {
  const rate = useACRE
    ? config.cotisationsRate * (1 - ACRE_REDUCTION)
    : config.cotisationsRate
  return { cotisationsSociales: annualCA * rate, rate }
}

interface IRResult {
  estimatedIR: number
  versementLiberatoire: number | null
  effectiveRate: number
}

function calculateIR(
  annualCA: number,
  revenuImposable: number,
  config: ActivityConfig,
  useVersementLiberatoire: boolean,
  familyParts: number,
  otherIncome: number,
): IRResult {
  if (useVersementLiberatoire) {
    return {
      estimatedIR: 0,
      versementLiberatoire: annualCA * config.versementLiberatoireRate,
      effectiveRate: config.versementLiberatoireRate,
    }
  }

  const totalRevenuImposable = revenuImposable + otherIncome
  const quotient = totalRevenuImposable / familyParts
  const totalIR = calculateProgressiveIR(quotient) * familyParts
  const estimatedIR =
    totalRevenuImposable > 0
      ? totalIR * (revenuImposable / totalRevenuImposable)
      : 0

  return {
    estimatedIR,
    versementLiberatoire: null,
    effectiveRate: revenuImposable > 0 ? estimatedIR / revenuImposable : 0,
  }
}

function calculateProgressiveIR(revenu: number): number {
  let ir = 0
  for (const bracket of IR_BRACKETS) {
    if (revenu <= bracket.min) break
    const taxable = Math.min(revenu, bracket.max) - bracket.min
    ir += taxable * bracket.rate
  }
  return ir
}

// --- Public API ---

export function calculateTaxes(settings: CalculatorSettings): TaxBreakdown {
  const config = ACTIVITY_CONFIGS[settings.activityType]
  const { annualCA, useACRE, useVersementLiberatoire, familyParts, otherIncome } = settings

  const abattementAmount = Math.max(annualCA * config.abattementIR, MIN_ABATTEMENT_IR)
  const revenuImposable = Math.max(annualCA - abattementAmount, 0)

  const { cotisationsSociales, rate: cotisationsRate } = calculateCotisations(
    annualCA,
    config,
    useACRE,
  )
  const { estimatedIR, versementLiberatoire, effectiveRate } = calculateIR(
    annualCA,
    revenuImposable,
    config,
    useVersementLiberatoire,
    familyParts,
    otherIncome,
  )

  const netRevenu =
    annualCA - cotisationsSociales - estimatedIR - (versementLiberatoire ?? 0)

  return {
    annualCA,
    cotisationsSociales,
    cotisationsSocialesRate: cotisationsRate,
    abattementIR: abattementAmount,
    revenuImposable,
    estimatedIR,
    effectiveTMI: effectiveRate,
    versementLiberatoire,
    netRevenu: Math.max(netRevenu, 0),
    netRevenuMonthly: Math.max(netRevenu / 12, 0),
  }
}

export function calculateTVA(
  activityType: ActivityType,
  annualCA: number,
  purchases: Purchase[],
): TVABreakdown {
  const config = ACTIVITY_CONFIGS[activityType]
  const isSubjectToTVA = annualCA > config.tvaFranchiseSeuil

  const tvaCollectee = isSubjectToTVA ? annualCA * 0.2 : 0
  const tvaDeductible = isSubjectToTVA
    ? purchases.reduce((sum, p) => sum + p.amountHT * (p.tvaRate / 100), 0)
    : 0

  return {
    isSubjectToTVA,
    caThreshold: config.tvaFranchiseSeuil,
    majoredThreshold: config.tvaFranchiseSeuilMajore,
    tvaCollectee,
    tvaDeductible,
    tvaToPay: Math.max(tvaCollectee - tvaDeductible, 0),
  }
}

export function getThresholdProgress(
  activityType: ActivityType,
  annualCA: number,
  field: ThresholdField,
): { percentage: number; isOverLimit: boolean; remaining: number } {
  const threshold = ACTIVITY_CONFIGS[activityType][field]
  const percentage = (annualCA / threshold) * 100
  return {
    percentage: Math.min(percentage, 100),
    isOverLimit: annualCA > threshold,
    remaining: Math.max(threshold - annualCA, 0),
  }
}
