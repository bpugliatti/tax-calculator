import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ACTIVITY_CONFIGS } from "@/lib/constants/tax-rates"
import type { ActivityType } from "@/lib/types"

interface ActivityTypeSelectProps {
  value: ActivityType
  onChange: (value: ActivityType) => void
}

export function ActivityTypeSelect({ value, onChange }: ActivityTypeSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="activity-type">Type d'activité</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ActivityType)}>
        <SelectTrigger id="activity-type" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.entries(ACTIVITY_CONFIGS) as [ActivityType, typeof ACTIVITY_CONFIGS[ActivityType]][]).map(
            ([key, config]) => (
              <SelectItem key={key} value={key}>
                <div>
                  <div className="font-medium">{config.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {config.description}
                  </div>
                </div>
              </SelectItem>
            ),
          )}
        </SelectContent>
      </Select>
    </div>
  )
}
