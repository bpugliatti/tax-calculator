import type { ReactNode } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertTriangleIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  WalletIcon,
  ReceiptIcon,
  BarChart3Icon,
} from "lucide-react"
import { formatCurrency, formatPercent } from "@/lib/utils/formatters"
import { getThresholdProgress } from "@/lib/utils/tax-calculator"
import { ACTIVITY_CONFIGS } from "@/lib/constants/tax-rates"
import { cn } from "@/lib/utils"
import type { ActivityType, TaxBreakdown } from "@/lib/types"

interface TaxResultCardsProps {
  breakdown: TaxBreakdown
  activityType: ActivityType
}

export function TaxResultCards({ breakdown, activityType }: TaxResultCardsProps) {
  const config = ACTIVITY_CONFIGS[activityType]
  const caProgress = getThresholdProgress(activityType, breakdown.annualCA, "caSeuil")
  const tvaProgress = getThresholdProgress(activityType, breakdown.annualCA, "tvaFranchiseSeuil")

  if (breakdown.annualCA === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <BarChart3Icon className="size-12 mx-auto mb-3 opacity-30" />
        <p>Saisissez votre chiffre d'affaires pour voir les résultats</p>
      </div>
    )
  }

  const totalCharges =
    breakdown.cotisationsSociales +
    breakdown.estimatedIR +
    (breakdown.versementLiberatoire ?? 0)
  const chargesRate = totalCharges / breakdown.annualCA

  return (
    <div className="space-y-4">
      {caProgress.isOverLimit && (
        <Alert variant="destructive">
          <AlertTriangleIcon className="size-4" />
          <AlertTitle>Seuil de CA dépassé</AlertTitle>
          <AlertDescription>
            Votre CA dépasse le seuil de {formatCurrency(config.caSeuil)} pour votre
            activité. Vous perdrez le bénéfice du régime micro-entrepreneur.
          </AlertDescription>
        </Alert>
      )}

      {tvaProgress.isOverLimit && !caProgress.isOverLimit && (
        <Alert variant="warning">
          <AlertTriangleIcon className="size-4" />
          <AlertTitle>Franchise TVA dépassée</AlertTitle>
          <AlertDescription>
            Votre CA dépasse le seuil de franchise TVA ({formatCurrency(config.tvaFranchiseSeuil)}).
            Vous devez facturer la TVA et pouvez la déduire sur vos achats.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <MetricCard
          icon={<TrendingDownIcon className="size-4 text-red-500" />}
          label="Cotisations sociales"
          value={formatCurrency(breakdown.cotisationsSociales)}
          sub={formatPercent(breakdown.cotisationsSocialesRate)}
        />
        <MetricCard
          icon={<ReceiptIcon className="size-4 text-orange-500" />}
          label={
            breakdown.versementLiberatoire !== null
              ? "Versement libératoire"
              : "Impôt sur le revenu (estimé)"
          }
          value={formatCurrency(
            breakdown.versementLiberatoire !== null
              ? breakdown.versementLiberatoire
              : breakdown.estimatedIR,
          )}
          sub={formatPercent(breakdown.effectiveTMI)}
        />
        <MetricCard
          icon={<WalletIcon className="size-4 text-green-500" />}
          label="Revenu net mensuel"
          value={formatCurrency(breakdown.netRevenuMonthly)}
          sub={`${formatCurrency(breakdown.netRevenu)} / an`}
          highlight
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Détail du calcul</CardTitle>
          <CardDescription>Taux 2026 — {config.label}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <BreakdownLine
            label="Chiffre d'affaires brut"
            value={formatCurrency(breakdown.annualCA)}
            variant="strong"
          />
          <Separator />
          <BreakdownLine
            label={`Abattement forfaitaire IR (${formatPercent(config.abattementIR)})`}
            value={`− ${formatCurrency(breakdown.abattementIR)}`}
            sub="minimum 305 €"
            variant="muted"
          />
          <BreakdownLine
            label="Revenu imposable"
            value={formatCurrency(breakdown.revenuImposable)}
          />
          <Separator />
          <BreakdownLine
            label={`Cotisations sociales (${formatPercent(breakdown.cotisationsSocialesRate)})`}
            value={`− ${formatCurrency(breakdown.cotisationsSociales)}`}
            variant="debit"
          />
          {breakdown.versementLiberatoire !== null ? (
            <BreakdownLine
              label={`Versement libératoire (${formatPercent(config.versementLiberatoireRate)})`}
              value={`− ${formatCurrency(breakdown.versementLiberatoire)}`}
              variant="debit"
            />
          ) : (
            <BreakdownLine
              label={`IR estimé (taux effectif ~${formatPercent(breakdown.effectiveTMI)})`}
              value={`− ${formatCurrency(breakdown.estimatedIR)}`}
              variant="debit"
              sub="Estimation basée sur le barème progressif 2026"
            />
          )}
          <Separator />
          <BreakdownLine
            label="Total charges"
            value={`− ${formatCurrency(totalCharges)} (${formatPercent(chargesRate)})`}
            variant="debit-bold"
          />
          <BreakdownLine
            label="Revenu net annuel"
            value={formatCurrency(breakdown.netRevenu)}
            variant="credit"
          />
          <BreakdownLine
            label="Revenu net mensuel"
            value={formatCurrency(breakdown.netRevenuMonthly)}
            variant="credit"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Progression vers les seuils</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ThresholdProgress
            label="Seuil de CA micro-entreprise"
            current={breakdown.annualCA}
            threshold={config.caSeuil}
            progress={caProgress}
          />
          <ThresholdProgress
            label="Seuil franchise TVA"
            current={breakdown.annualCA}
            threshold={config.tvaFranchiseSeuil}
            progress={tvaProgress}
          />
        </CardContent>
      </Card>
    </div>
  )
}

// --- Sub-components ---

interface MetricCardProps {
  icon: ReactNode
  label: string
  value: string
  sub: string
  highlight?: boolean
}

function MetricCard({ icon, label, value, sub, highlight = false }: MetricCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 space-y-1",
        highlight
          ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800/30"
          : "bg-card",
      )}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{sub}</div>
    </div>
  )
}

type BreakdownVariant = "default" | "muted" | "strong" | "debit" | "debit-bold" | "credit"

const LABEL_CLASSES: Record<BreakdownVariant, string> = {
  default:       "text-sm",
  muted:         "text-sm text-muted-foreground",
  strong:        "text-sm font-semibold",
  debit:         "text-sm",
  "debit-bold":  "text-sm font-semibold",
  credit:        "text-sm font-semibold",
}

const VALUE_CLASSES: Record<BreakdownVariant, string> = {
  default:       "text-sm font-mono whitespace-nowrap",
  muted:         "text-sm font-mono whitespace-nowrap",
  strong:        "text-sm font-mono whitespace-nowrap font-bold",
  debit:         "text-sm font-mono whitespace-nowrap text-red-600 dark:text-red-400",
  "debit-bold":  "text-sm font-mono whitespace-nowrap font-bold text-red-600 dark:text-red-400",
  credit:        "text-sm font-mono whitespace-nowrap font-bold text-green-700 dark:text-green-400",
}

interface BreakdownLineProps {
  label: string
  value: string
  sub?: string
  variant?: BreakdownVariant
}

function BreakdownLine({ label, value, sub, variant = "default" }: BreakdownLineProps) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <span className={LABEL_CLASSES[variant]}>{label}</span>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span className={VALUE_CLASSES[variant]}>{value}</span>
    </div>
  )
}

interface ThresholdProgressProps {
  label: string
  current: number
  threshold: number
  progress: { percentage: number; isOverLimit: boolean; remaining: number }
}

function ThresholdProgress({ label, current, threshold, progress }: ThresholdProgressProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {formatCurrency(current)} / {formatCurrency(threshold)}
          </span>
          {progress.isOverLimit ? (
            <Badge variant="destructive" className="text-xs">
              <TrendingUpIcon className="size-3" /> Dépassé
            </Badge>
          ) : (
            <Badge variant="success" className="text-xs">
              {formatCurrency(progress.remaining)} restant
            </Badge>
          )}
        </div>
      </div>
      <Progress
        value={progress.percentage}
        className={progress.isOverLimit ? "[&>div]:bg-red-500" : ""}
      />
    </div>
  )
}
