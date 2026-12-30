import { useState, type ChangeEvent } from 'react'
import { Check, Lock, Save, Upload } from 'lucide-react'
import { mealSchedules } from '../../data/mealSchedules'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { updateRestaurantStore } from '../../utils/restaurantStore'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Input,
  PageHeader,
  Select,
} from '../../components/ui'

export function AdminSettingsPage() {
  const { settings } = useRestaurantStore()
  const [name, setName] = useState(settings.name)
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl)
  const [address, setAddress] = useState(settings.address)
  const [phone, setPhone] = useState(settings.phone)
  const [defaultLanguageCode, setDefaultLanguageCode] = useState<'en' | 'ta'>(
    settings.defaultLanguageCode,
  )
  const [gstPercent, setGstPercent] = useState(String(settings.gstRate * 100))
  const [saved, setSaved] = useState(false)

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    const parsedGst = Math.max(0, Number(gstPercent) || 0) / 100
    updateRestaurantStore((store) => ({
      ...store,
      settings: {
        ...store.settings,
        name: name.trim() || store.settings.name,
        logoUrl: logoUrl.trim() || store.settings.logoUrl,
        address: address.trim() || store.settings.address,
        phone: phone.trim() || store.settings.phone,
        defaultLanguageCode,
        gstRate: Number(parsedGst.toFixed(4)),
      },
    }))
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Settings"
        description="Configure restaurant branding, contact details, default language, and GST rate."
        actions={
          <Button variant="primary" leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
            Save Settings
          </Button>
        }
      />

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>Settings saved and synced to Customer Panel & Bills.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Profile & Tax</CardTitle>
            <CardDescription>Displayed in Customer Header & 80mm Bills</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField label="Restaurant Name" htmlFor="set-name">
              <Input id="set-name" value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Logo URL" htmlFor="set-logo">
                <Input id="set-logo" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
              </FormField>
              <FormField label="Upload Logo" htmlFor="set-logo-file">
                <label className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Logo</span>
                  <input
                    id="set-logo-file"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              </FormField>
            </div>

            <FormField label="Restaurant Address" htmlFor="set-addr">
              <Input id="set-addr" value={address} onChange={(e) => setAddress(e.target.value)} />
            </FormField>

            <FormField label="Contact Number" htmlFor="set-phone">
              <Input id="set-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </FormField>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField label="Default Language" htmlFor="set-lang">
                <Select
                  id="set-lang"
                  value={defaultLanguageCode}
                  onChange={(e) => setDefaultLanguageCode(e.target.value as 'en' | 'ta')}
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </Select>
              </FormField>
              <FormField label="Currency" htmlFor="set-curr">
                <Input id="set-curr" value="INR (₹)" readOnly />
              </FormField>
              <FormField label="GST (%)" htmlFor="set-gst">
                <Input
                  id="set-gst"
                  type="number"
                  min={0}
                  max={28}
                  step="0.5"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                />
              </FormField>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-500" />
              <div>
                <CardTitle>Fixed Meal Schedule (Read-Only)</CardTitle>
                <CardDescription>IST timings cannot be modified from Admin Settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {mealSchedules.map((sched) => (
              <div
                key={sched.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-slate-900">{sched.nameEn}</span>
                <Badge variant={sched.status === 'open' ? 'success' : 'neutral'}>
                  {sched.timingLabelEn}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
