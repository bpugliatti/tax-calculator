import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  CalendarIcon,
  InfoIcon,
  BookOpenIcon,
  AlertTriangleIcon,
} from "lucide-react"
import { ACTIVITY_CONFIGS, IR_BRACKETS } from "@/lib/constants/tax-rates"
import { formatCurrency, formatPercent } from "@/lib/utils/formatters"

const KEY_DATES = [
  {
    date: "31 janv.",
    label: "Déclaration URSSAF — mensuelle",
    description: "Pour les auto-entrepreneurs ayant opté pour la déclaration mensuelle",
  },
  {
    date: "30 avr.",
    label: "Déclaration URSSAF — trimestrielle (T1)",
    description: "CA du 1er trimestre (janv.–mars)",
  },
  {
    date: "Mai",
    label: "Déclaration de revenus (IR)",
    description: "Déclaration annuelle des revenus 2025 en ligne sur impots.gouv.fr",
  },
  {
    date: "31 juil.",
    label: "Déclaration URSSAF — trimestrielle (T2)",
    description: "CA du 2ème trimestre (avr.–juin)",
  },
  {
    date: "31 oct.",
    label: "Déclaration URSSAF — trimestrielle (T3)",
    description: "CA du 3ème trimestre (juil.–sept.)",
  },
  {
    date: "31 janv. 2027",
    label: "Déclaration URSSAF — trimestrielle (T4)",
    description: "CA du 4ème trimestre (oct.–déc.)",
  },
]

const OBLIGATIONS = [
  {
    title: "Livre de recettes",
    description:
      "Tenu chronologiquement avec date, montant, origine et mode de règlement. Conservé 10 ans.",
  },
  {
    title: "Registre des achats",
    description:
      "Obligatoire pour les activités de vente ou les prestations de services avec achat de marchandises.",
  },
  {
    title: "Compte bancaire dédié",
    description:
      "Obligatoire si le CA dépasse 10 000 € pendant 2 années consécutives.",
  },
  {
    title: "Mentions sur les factures",
    description:
      'Numéro SIRET, mention "micro-entreprise" ou "auto-entrepreneur", mention TVA si applicable. En franchise TVA : "TVA non applicable, art. 293 B du CGI".',
  },
  {
    title: "Formation professionnelle",
    description:
      "Contribution CFP incluse dans les cotisations sociales (0,1 % à 0,3 % du CA selon l'activité).",
  },
]

export function InfoPage() {
  return (
    <div className="space-y-6">
      <Alert variant="info">
        <InfoIcon className="size-4" />
        <AlertTitle>Informations 2026</AlertTitle>
        <AlertDescription>
          Les taux affichés sont ceux applicables en 2026. Le barème IR correspond aux
          revenus 2025 déclarés en 2026. Sources : URSSAF, service-public.fr.
        </AlertDescription>
      </Alert>

      {/* Taux de cotisations */}
      <Card>
        <CardHeader>
          <CardTitle>Taux de cotisations sociales 2026</CardTitle>
          <CardDescription>
            Appliqués sur le chiffre d'affaires brut (régime simplifié URSSAF)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(
              Object.entries(ACTIVITY_CONFIGS) as [
                string,
                (typeof ACTIVITY_CONFIGS)[keyof typeof ACTIVITY_CONFIGS],
              ][]
            ).map(([, config]) => (
              <div key={config.label} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium text-sm">{config.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {config.description}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <Badge variant="secondary">
                      {formatPercent(config.cotisationsRate)} cotisations
                    </Badge>
                    <br />
                    <Badge variant="outline" className="text-xs">
                      Abattement IR {formatPercent(config.abattementIR)}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <InfoPill label="CA seuil" value={formatCurrency(config.caSeuil)} />
                  <InfoPill
                    label="TVA franchise"
                    value={formatCurrency(config.tvaFranchiseSeuil)}
                  />
                  <InfoPill
                    label="Versement lib."
                    value={formatPercent(config.versementLiberatoireRate)}
                  />
                  <InfoPill
                    label="TVA majoré"
                    value={formatCurrency(config.tvaFranchiseSeuilMajore)}
                  />
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Barème IR */}
      <Card>
        <CardHeader>
          <CardTitle>Barème progressif IR 2026</CardTitle>
          <CardDescription>
            Applicable aux revenus 2025 — après abattement forfaitaire micro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {IR_BRACKETS.map((bracket, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-sm py-1.5 border-b last:border-0"
              >
                <span className="text-muted-foreground">
                  {formatCurrency(bracket.min)} —{" "}
                  {bracket.max === Infinity
                    ? "au-delà"
                    : formatCurrency(bracket.max)}
                </span>
                <Badge
                  variant={
                    bracket.rate === 0
                      ? "success"
                      : bracket.rate >= 0.41
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {formatPercent(bracket.rate, 0)}
                </Badge>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            * Le barème s'applique par part fiscale (quotient familial). L'impôt
            calculé est ensuite multiplié par le nombre de parts.
          </p>
        </CardContent>
      </Card>

      {/* Dates clés */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="size-4" />
            Dates clés 2026
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {KEY_DATES.map((item) => (
            <div key={item.date} className="flex items-start gap-3">
              <Badge variant="outline" className="shrink-0 font-mono">
                {item.date}
              </Badge>
              <div>
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs text-muted-foreground">
                  {item.description}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Obligations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpenIcon className="size-4" />
            Obligations comptables
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {OBLIGATIONS.map((item) => (
            <div key={item.title} className="space-y-0.5">
              <div className="font-medium">{item.title}</div>
              <div className="text-muted-foreground text-xs">{item.description}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Avertissement */}
      <Alert variant="warning">
        <AlertTriangleIcon className="size-4" />
        <AlertTitle>Avertissement</AlertTitle>
        <AlertDescription>
          Cet outil est fourni à titre indicatif uniquement. Les calculs sont des
          estimations basées sur les taux 2026. Pour une situation personnelle, consultez
          un expert-comptable ou l'URSSAF.
        </AlertDescription>
      </Alert>
    </div>
  )
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-muted px-2 py-1">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  )
}
