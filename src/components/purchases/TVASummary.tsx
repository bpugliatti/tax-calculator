import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2Icon, AlertTriangleIcon, InfoIcon } from "lucide-react"
import { formatCurrency } from "@/lib/utils/formatters"
import { ACTIVITY_CONFIGS } from "@/lib/constants/tax-rates"
import type { ActivityType, TVABreakdown } from "@/lib/types"

interface TVASummaryProps {
  tvaBreakdown: TVABreakdown
  activityType: ActivityType
  annualCA: number
  totalPurchasesHT: number
  totalTVADeductible: number
}

export function TVASummary({
  tvaBreakdown,
  activityType,
  annualCA,
  totalPurchasesHT,
  totalTVADeductible,
}: TVASummaryProps) {
  const config = ACTIVITY_CONFIGS[activityType]

  if (annualCA === 0) {
    return (
      <Alert variant="info">
        <InfoIcon className="size-4" />
        <AlertTitle>Saisissez votre CA</AlertTitle>
        <AlertDescription>
          Indiquez votre chiffre d'affaires dans l'onglet Calculateur pour voir votre
          statut TVA.
        </AlertDescription>
      </Alert>
    )
  }

  if (!tvaBreakdown.isSubjectToTVA) {
    return (
      <div className="space-y-4">
        <Alert variant="success">
          <CheckCircle2Icon className="size-4" />
          <AlertTitle>Franchise en base de TVA</AlertTitle>
          <AlertDescription>
            Votre CA ({formatCurrency(annualCA)}) est sous le seuil de{" "}
            {formatCurrency(config.tvaFranchiseSeuil)}. Vous n'êtes pas assujetti à la
            TVA : vous ne la facturez pas et ne pouvez pas la déduire.
          </AlertDescription>
        </Alert>

        {tvaBreakdown.caThreshold - annualCA < tvaBreakdown.caThreshold * 0.15 && (
          <Alert variant="warning">
            <AlertTriangleIcon className="size-4" />
            <AlertTitle>Attention — proche du seuil</AlertTitle>
            <AlertDescription>
              Il vous reste seulement{" "}
              {formatCurrency(tvaBreakdown.caThreshold - annualCA)} avant de devenir
              assujetti à la TVA. Anticipez dès maintenant !
            </AlertDescription>
          </Alert>
        )}

        <FranchiseInfoCard config={config} annualCA={annualCA} totalPurchasesHT={totalPurchasesHT} />
      </div>
    )
  }

  // Assujetti TVA
  return (
    <div className="space-y-4">
      <Alert variant="warning">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>Assujetti à la TVA</AlertTitle>
        <AlertDescription>
          Votre CA dépasse le seuil de {formatCurrency(config.tvaFranchiseSeuil)}.
          Vous devez facturer la TVA à vos clients et pouvez déduire la TVA de vos
          achats professionnels.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bilan TVA annuel estimé</CardTitle>
          <CardDescription>Basé sur un taux de TVA collectée à 20 %</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <TVALine
            label="TVA collectée (clients)"
            value={tvaBreakdown.tvaCollectee}
            badge={<Badge variant="destructive">À reverser</Badge>}
          />
          <TVALine
            label="TVA déductible (achats)"
            value={-tvaBreakdown.tvaDeductible}
            badge={<Badge variant="success">Récupérable</Badge>}
          />
          <Separator />
          <TVALine
            label="TVA nette à reverser à l'État"
            value={tvaBreakdown.tvaToPay}
            highlight
          />
        </CardContent>
      </Card>

      {totalPurchasesHT > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Récapitulatif des achats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total achats HT</span>
              <span>{formatCurrency(totalPurchasesHT)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">TVA déductible totale</span>
              <span className="text-blue-600 dark:text-blue-400">
                {formatCurrency(totalTVADeductible)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function TVALine({
  label,
  value,
  badge,
  highlight = false,
}: {
  label: string
  value: number
  badge?: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className={`text-sm ${highlight ? "font-semibold" : ""}`}>{label}</span>
        {badge}
      </div>
      <span
        className={`font-mono text-sm ${
          highlight
            ? "font-bold text-orange-600 dark:text-orange-400"
            : value < 0
              ? "text-green-600 dark:text-green-400"
              : ""
        }`}
      >
        {value < 0 ? "− " : ""}
        {formatCurrency(Math.abs(value))}
      </span>
    </div>
  )
}

function FranchiseInfoCard({
  config,
  annualCA,
  totalPurchasesHT,
}: {
  config: { tvaFranchiseSeuil: number; tvaFranchiseSeuilMajore: number }
  annualCA: number
  totalPurchasesHT: number
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Informations franchise TVA</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Seuil franchise de base</span>
          <span>{formatCurrency(config.tvaFranchiseSeuil)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Seuil majoré (tolérance)</span>
          <span>{formatCurrency(config.tvaFranchiseSeuilMajore)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Votre CA actuel</span>
          <span className="font-medium">{formatCurrency(annualCA)}</span>
        </div>
        <Separator />
        <p className="text-xs text-muted-foreground">
          En franchise TVA, la mention <strong>"TVA non applicable, art. 293 B du CGI"</strong>{" "}
          est obligatoire sur toutes vos factures.
          {totalPurchasesHT > 0 && (
            <span>
              {" "}
              Note: vous ne pouvez pas récupérer la TVA sur vos achats (
              {formatCurrency(totalPurchasesHT)} HT saisis).
            </span>
          )}
        </p>
      </CardContent>
    </Card>
  )
}
