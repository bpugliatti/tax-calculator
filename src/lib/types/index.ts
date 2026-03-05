export type ActivityType = "vente" | "services_bic" | "liberal_bnc" | "cipav"

// Keys of ActivityConfig used as threshold selectors
export type ThresholdField = "caSeuil" | "tvaFranchiseSeuil"

export type TVARate = 0 | 5.5 | 10 | 20

export interface ActivityConfig {
  label: string
  description: string
  cotisationsRate: number
  abattementIR: number
  versementLiberatoireRate: number
  caSeuil: number
  tvaFranchiseSeuil: number
  tvaFranchiseSeuilMajore: number
}

export interface Purchase {
  id: string
  description: string
  amountHT: number
  tvaRate: TVARate
  date: string
  category: PurchaseCategory
}

export type PurchaseCategory =
  | "materiel"
  | "logiciel"
  | "formation"
  | "transport"
  | "communication"
  | "bureau"
  | "autre"

export interface CalculatorSettings {
  activityType: ActivityType
  annualCA: number
  useACRE: boolean
  useVersementLiberatoire: boolean
  familyParts: number
  otherIncome: number
}

export interface TaxBreakdown {
  annualCA: number
  cotisationsSociales: number
  cotisationsSocialesRate: number
  abattementIR: number
  revenuImposable: number
  estimatedIR: number
  effectiveTMI: number
  versementLiberatoire: number | null
  netRevenu: number
  netRevenuMonthly: number
}

export interface TVABreakdown {
  isSubjectToTVA: boolean
  caThreshold: number
  majoredThreshold: number
  tvaCollectee: number
  tvaDeductible: number
  tvaToPay: number
}
