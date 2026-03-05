import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { PlusIcon } from "lucide-react"
import { PURCHASE_CATEGORIES, TVA_RATES } from "@/lib/constants/tax-rates"
import type { Purchase, PurchaseCategory, TVARate } from "@/lib/types"

interface PurchaseFormProps {
  onAdd: (purchase: Omit<Purchase, "id">) => void
}

function makeEmptyForm() {
  return {
    description: "",
    amountHT: "",
    tvaRate: "20" as string,
    date: new Date().toISOString().split("T")[0],
    category: "materiel" as PurchaseCategory,
  }
}

export function PurchaseForm({ onAdd }: PurchaseFormProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(makeEmptyForm)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const amountHT = parseFloat(form.amountHT)
    if (!form.description || isNaN(amountHT) || amountHT <= 0) return

    onAdd({
      description: form.description,
      amountHT,
      tvaRate: parseInt(form.tvaRate) as TVARate,
      date: form.date,
      category: form.category,
    })
    setForm(makeEmptyForm())
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          Ajouter un achat
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nouvel achat professionnel</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="ex: Ordinateur portable"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="amount-ht">Montant HT (€)</Label>
              <Input
                id="amount-ht"
                type="number"
                min="0"
                step="0.01"
                value={form.amountHT}
                onChange={(e) => setForm((f) => ({ ...f, amountHT: e.target.value }))}
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tva-rate">Taux TVA</Label>
              <Select
                value={form.tvaRate}
                onValueChange={(v) => setForm((f) => ({ ...f, tvaRate: v }))}
              >
                <SelectTrigger id="tva-rate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TVA_RATES.map((rate) => (
                    <SelectItem key={rate} value={String(rate)}>
                      {rate} %
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="category">Catégorie</Label>
              <Select
                value={form.category}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, category: v as PurchaseCategory }))
                }
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PURCHASE_CATEGORIES).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
          </div>

          {/* Preview — derive once to avoid repeated parsing in JSX */}
          {(() => {
            const amountHT = parseFloat(form.amountHT)
            const tvaRate = parseInt(form.tvaRate) / 100
            if (!form.amountHT || amountHT <= 0) return null
            const tvaAmount = amountHT * tvaRate
            return (
              <div className="rounded-md bg-muted p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Montant HT</span>
                  <span>{amountHT.toLocaleString("fr-FR")} €</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">TVA ({form.tvaRate} %)</span>
                  <span>
                    {tvaAmount.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €
                  </span>
                </div>
                <div className="flex justify-between font-medium border-t pt-1 mt-1">
                  <span>Total TTC</span>
                  <span>
                    {(amountHT + tvaAmount).toLocaleString("fr-FR", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    €
                  </span>
                </div>
              </div>
            )
          })()}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit">Ajouter</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
