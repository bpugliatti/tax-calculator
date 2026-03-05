import type { ComponentType } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Header } from "@/components/layout/Header"
import { CalculatorPage } from "@/pages/CalculatorPage"
import { PurchasesPage } from "@/pages/PurchasesPage"
import { InfoPage } from "@/pages/InfoPage"
import { CalculatorIcon, ShoppingBagIcon, BookOpenIcon } from "lucide-react"

interface TabConfig {
  value: string
  label: string
  Icon: ComponentType<{ className?: string }>
  Page: ComponentType
}

const TABS: TabConfig[] = [
  { value: "calculator", label: "Calculateur",  Icon: CalculatorIcon,  Page: CalculatorPage },
  { value: "purchases",  label: "Achats & TVA", Icon: ShoppingBagIcon, Page: PurchasesPage  },
  { value: "info",       label: "Infos & Taux", Icon: BookOpenIcon,    Page: InfoPage       },
]

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Tabs defaultValue="calculator">
          <TabsList className="mb-6">
            {TABS.map(({ value, label, Icon }) => (
              <TabsTrigger key={value} value={value} className="gap-1.5">
                <Icon className="size-3.5" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          {TABS.map(({ value, Page }) => (
            <TabsContent key={value} value={value}>
              <Page />
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  )
}
