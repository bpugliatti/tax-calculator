import type { ActivityConfig, ActivityType, PurchaseCategory } from "@/lib/types"


// Abattement forfaitaire minimum — art. 50-0 et 102 ter du CGI
export const MIN_ABATTEMENT_IR = 305

// Taux 2026 - Source: URSSAF, lecoindesentrepreneurs.fr
export const ACTIVITY_CONFIGS: Record<ActivityType, ActivityConfig> = {
  vente: {
    label: "Vente de marchandises",
    description: "Achat/revente de biens, restauration, hébergement",
    cotisationsRate: 0.123,
    abattementIR: 0.71,
    versementLiberatoireRate: 0.01,
    caSeuil: 203_100,
    tvaFranchiseSeuil: 85_000,
    tvaFranchiseSeuilMajore: 93_500,
  },
  services_bic: {
    label: "Prestations de services (BIC)",
    description: "Services artisanaux, agents commerciaux, etc.",
    cotisationsRate: 0.212,
    abattementIR: 0.5,
    versementLiberatoireRate: 0.017,
    caSeuil: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseSeuilMajore: 41_250,
  },
  liberal_bnc: {
    label: "Professions libérales (BNC)",
    description: "Consultants, freelances, professions non réglementées",
    cotisationsRate: 0.256,
    abattementIR: 0.34,
    versementLiberatoireRate: 0.022,
    caSeuil: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseSeuilMajore: 41_250,
  },
  cipav: {
    label: "Professions libérales (CIPAV)",
    description: "Architectes, ingénieurs, géomètres, professions réglementées",
    cotisationsRate: 0.232,
    abattementIR: 0.34,
    versementLiberatoireRate: 0.022,
    caSeuil: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseSeuilMajore: 41_250,
  },
}

// Barème progressif IR 2026 (revenus 2025, déclarés en 2026)
// Source: Direction Générale des Finances Publiques
export const IR_BRACKETS = [
  { min: 0, max: 11_294, rate: 0 },
  { min: 11_294, max: 28_797, rate: 0.11 },
  { min: 28_797, max: 82_341, rate: 0.3 },
  { min: 82_341, max: 177_106, rate: 0.41 },
  { min: 177_106, max: Infinity, rate: 0.45 },
]

// Réduction de taux ACRE (aide à la création) : 50% pendant 4 trimestres civils
export const ACRE_REDUCTION = 0.5

// Seuil de revenu fiscal N-2 pour le versement libératoire (2026)
export const VERSEMENT_LIB_INCOME_THRESHOLD = 27_794 // par part fiscale

export const TVA_RATES = [0, 5.5, 10, 20] as const

export const PURCHASE_CATEGORIES: Record<PurchaseCategory, string> = {
  materiel: "Matériel & Équipement",
  logiciel: "Logiciel & Abonnement",
  formation: "Formation",
  transport: "Transport & Déplacement",
  communication: "Communication & Marketing",
  bureau: "Fournitures de bureau",
  autre: "Autre",
}

