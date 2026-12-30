import { useState } from 'react'
import { Check, Save } from 'lucide-react'
import { getKitchenSettings, saveKitchenSettings } from '../../utils/kitchenHelpers'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  PageHeader,
} from '../../components/ui'

export function KitchenSettingsPage() {
  const initial = getKitchenSettings()
  const [soundEnabled, setSoundEnabled] = useState(initial.soundEnabled)
  const [delayedMinutes, setDelayedMinutes] = useState(String(initial.delayedThresholdMinutes))
  const [refreshSeconds, setRefreshSeconds] = useState(String(initial.autoRefreshSeconds))
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    saveKitchenSettings({
      soundEnabled,
      delayedThresholdMinutes: Math.max(5, Number(delayedMinutes) || 15),
      autoRefreshSeconds: Math.max(5, Number(refreshSeconds) || 15),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kitchen Settings"
        description="Configure KDS alert sound, delayed-order threshold, and auto-refresh interval."
        actions={
          <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
            Save KDS Settings
          </Button>
        }
      />

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>Kitchen Display settings saved.</span>
        </div>
      )}

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Display & Alert Preferences</CardTitle>
          <CardDescription>Prepared for future Supabase real-time subscriptions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900">New Order Sound Chime</p>
              <p className="text-xs text-slate-500">
                Play a gentle alert tone once for each newly received order.
              </p>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
          </label>

          <FormField
            label="Delayed Order Threshold (Minutes)"
            htmlFor="kds-delay"
            hint="Orders waiting longer than this threshold display a Delayed priority alert."
          >
            <Input
              id="kds-delay"
              type="number"
              min={5}
              value={delayedMinutes}
              onChange={(e) => setDelayedMinutes(e.target.value)}
            />
          </FormField>

          <FormField label="Auto-Refresh Interval (Seconds)" htmlFor="kds-refresh">
            <Input
              id="kds-refresh"
              type="number"
              min={5}
              value={refreshSeconds}
              onChange={(e) => setRefreshSeconds(e.target.value)}
            />
          </FormField>
        </CardContent>
      </Card>
    </div>
  )
}
