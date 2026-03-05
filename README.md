# Calculateur Micro-Entreprise 🇫🇷

A tax calculator for French **micro-entrepreneurs** (auto-entrepreneurs). Enter your chiffre d'affaires and get an instant breakdown of your social charges, income tax estimate, TVA status, and net revenue — all based on the official 2026 rates.

---

## Features

- **Calculateur** — CA input (annual or monthly), ACRE toggle, versement libératoire toggle, quotient familial, real-time tax breakdown with threshold progress bars
- **Achats & TVA** — track professional purchases, TVA franchise status, TVA collectée vs déductible
- **Infos & Taux** — 2026 rate reference tables, IR brackets, key URSSAF dates, accounting obligations

All data is persisted in `localStorage` — no account, no server.

---

## Local Setup

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher (bundled with Node.js)

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd tax-calculator

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Other commands

```bash
npm run build      # Production build (output in /dist)
npm run preview    # Preview the production build locally
npm run lint       # Run ESLint
```

---

## Tech Stack

| Tool | Role |
|---|---|
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [React 19](https://react.dev/) | UI framework |
| [TypeScript](https://www.typescriptlang.org/) | Static typing (strict mode) |
| [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com/) | Component library |
| [Radix UI](https://www.radix-ui.com/) | Accessible primitives |
| [Lucide React](https://lucide.dev/) | Icons |

---

## Architecture Guide

> The following is a walkthrough of the project's structure and design decisions — intended for anyone joining the codebase.

### Separation of Concerns — The Core Principle

The entire project is organized around one rule: **each file has one job and one job only**. No file mixes business logic with UI rendering with data persistence.

```
src/
  lib/          ← Pure logic, zero React
  hooks/        ← React state management, zero JSX
  components/   ← Pure UI, minimal logic
  pages/        ← Assembly — glues hooks + components
```

If you're fixing a tax rate, you go to `lib/constants/tax-rates.ts`. If you're fixing a UI bug, you go to `components/`. You never have to hunt.

---

### The `lib/` Layer — Framework-Agnostic Business Logic

This is the most important layer. Everything in `lib/` is **plain TypeScript with zero React dependency**.

**`lib/types/index.ts`** — Single source of truth for all data shapes:
```ts
export interface Purchase { id: string; amountHT: number; tvaRate: TVARate ... }
export interface TaxBreakdown { cotisationsSociales: number; netRevenu: number ... }
```
Every other file imports from here. If a type changes, there's exactly one place to update.

**`lib/constants/tax-rates.ts`** — All magic numbers live here, documented with sources:
```ts
// Taux 2026 - Source: URSSAF, lecoindesentrepreneurs.fr
export const ACTIVITY_CONFIGS: Record<ActivityType, ActivityConfig> = { ... }
```
A junior dev should never see `0.212` appear raw in a component. They see `config.cotisationsRate`. Next year when URSSAF updates the rates, you change **one file**.

**`lib/utils/tax-calculator.ts`** — Pure functions, no side effects:
```ts
export function calculateTaxes(settings: CalculatorSettings): TaxBreakdown { ... }
export function calculateTVA(...): TVABreakdown { ... }
```
These are **testable in isolation**. You can write unit tests without mounting a single React component. Input goes in, output comes out, same result every time.

`calculateTaxes` itself is a thin assembler — the real work happens in two private helpers:

```ts
function calculateCotisations(annualCA, config, useACRE): CotisationsResult { ... }
function calculateIR(annualCA, revenuImposable, config, ...): IRResult { ... }
```

---

### Custom Hooks — The State Layer

Hooks are the bridge between pure logic and React. They handle **state management and persistence**, nothing else.

**`useLocalStorage`** — generic, reusable primitive:
```ts
export function useLocalStorage<T>(key: string, initialValue: T) { ... }
```
Written once, used everywhere. Not tied to this project specifically.

**`useCalculatorSettings`** and **`usePurchases`** — domain-specific hooks built on top of it:
```ts
export function usePurchases() {
  const [purchases, setPurchases] = useLocalStorage<Purchase[]>('purchases', [])

  const addPurchase = useCallback((purchase) => { ... }, [setPurchases])
  const removePurchase = useCallback((id) => { ... }, [setPurchases])

  // Derived state — computed, not stored
  const totalHT = useMemo(() => purchases.reduce(...), [purchases])

  return { purchases, addPurchase, removePurchase, totalHT, totalTVA, totalTTC }
}
```

Two things to note:
- **`useCallback`** on mutations — prevents unnecessary child re-renders
- **Derived state is computed, not stored** — `totalHT`, `totalTVA` are calculated from `purchases` on the fly. We never store redundant data that can get out of sync

---

### Component Architecture — Dumb vs Smart

**Smart components (pages)** — know about hooks, orchestrate data flow:
```ts
export function CalculatorPage() {
  const { settings, updateSettings } = useCalculatorSettings()  // ← hook
  const breakdown = useMemo(() => calculateTaxes(settings), [settings])  // ← lib

  return <TaxResultCards breakdown={breakdown} ... />  // ← dumb component
}
```

**Dumb components** — receive props, render UI, emit events upward. `TaxResultCards` doesn't know what a `useCalculatorSettings` hook is. It just takes a `TaxBreakdown` and renders it. This makes it reusable, previewable in isolation, and easy to test.

---

### `useMemo` for Expensive Derivations

Tax calculations run on every keystroke. We protect them:
```ts
const breakdown = useMemo(
  () => calculateTaxes(settings),
  [settings],  // only recalculates when settings actually change
)
```
The function `calculateTaxes` is pure, so `useMemo` is safe and predictable here.

---

### TypeScript Strictness — Errors at Compile Time, Not Runtime

`tsconfig.app.json` has `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`. This is intentionally aggressive. The build will **fail** if you declare a variable you don't use. That's a feature, not a bug — it catches dead code before it reaches production.

We also use **discriminated union types**:
```ts
export type ActivityType = "vente" | "services_bic" | "liberal_bnc" | "cipav"
```
TypeScript will warn you if you forget to handle a case in a switch. It's a safety net for business logic correctness.

---

### Data Flow — Strictly Unidirectional

```
User input
    ↓
Page (reads hook, calls updater)
    ↓
Hook (updates localStorage state)
    ↓
useMemo recomputes breakdown
    ↓
Props flow down to display components
    ↓
UI re-renders
```

No component reaches up to mutate a parent's state. No global mutable store. Data flows one direction — easy to trace, easy to debug.

---

### Constants as the Single Source of Truth

When you add a new activity type, here's every file you touch:
1. `lib/types/index.ts` — add to the union type
2. `lib/constants/tax-rates.ts` — add its config object

That's it. Every dropdown, every calculation, every info page reads from that config.

---

### Component Variant Pattern

Instead of boolean prop flags, display components use a `variant` prop backed by a lookup table:

```ts
// Bad — flags can be combined in contradictory ways
<BreakdownLine bold negative highlight />

// Good — states are explicit and mutually exclusive
<BreakdownLine variant="debit-bold" />
```

The lookup tables (`LABEL_CLASSES`, `VALUE_CLASSES`) map variants to Tailwind classes in one place. Changing the style of all "debit" lines means editing one string.

---

### Adding a New Tab

The tab configuration lives in a single data array in `App.tsx`:

```ts
const TABS: TabConfig[] = [
  { value: "calculator", label: "Calculateur", Icon: CalculatorIcon, Page: CalculatorPage },
  { value: "purchases",  label: "Achats & TVA", Icon: ShoppingBagIcon, Page: PurchasesPage },
  { value: "info",       label: "Infos & Taux", Icon: BookOpenIcon,    Page: InfoPage },
]
```

To add a fourth tab: add one object to the array and create the corresponding page component. Nothing else changes.

---

### The Guiding Heuristics

> **If a file grows past ~150 lines, it's doing too much. Split it.**

> **If you need to scroll to understand what a function does, extract a named sub-function.**

> **If a number appears more than once without a name, it belongs in `constants/`.**

---

## Tax Rates Reference (2026)

| Activity | Cotisations | Abattement IR | CA Seuil | TVA Franchise |
|---|---|---|---|---|
| Vente de marchandises | 12.3 % | 71 % | 203 100 € | 85 000 € |
| Prestations de services (BIC) | 21.2 % | 50 % | 83 600 € | 37 500 € |
| Professions libérales (BNC) | 25.6 % | 34 % | 83 600 € | 37 500 € |
| Professions libérales (CIPAV) | 23.2 % | 34 % | 83 600 € | 37 500 € |

Sources: [URSSAF](https://www.autoentrepreneur.urssaf.fr), [lecoindesentrepreneurs.fr](https://www.lecoindesentrepreneurs.fr), [service-public.fr](https://entreprendre.service-public.gouv.fr)

> **Disclaimer** — This tool is provided for informational purposes only. Figures are estimates based on 2026 rates. For your personal situation, consult an accountant or the URSSAF directly.
