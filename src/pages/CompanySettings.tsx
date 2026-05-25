import { useState } from 'react'
import { Save, Upload } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { CompanyDetails } from '../types'

export default function CompanySettings() {
  const { data, updateCompany } = useApp()
  const [form, setForm] = useState<CompanyDetails>({ ...data.company })
  const [saved, setSaved] = useState(false)

  const handleChange = (field: keyof CompanyDetails, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      handleChange('logo', reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateCompany(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Details</h1>
        <p className="text-slate-600">
          These details appear automatically on every invoice PDF.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Company Name</label>
            <input
              value={form.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">GSTIN</label>
            <input
              value={form.gstin}
              onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
              required
            />
          </div>
          <div>
            <label className="label">Mobile Number</label>
            <input
              value={form.mobile}
              onChange={(e) => handleChange('mobile', e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Company Logo</label>
            <div className="flex items-center gap-4">
              {form.logo && (
                <img src={form.logo} alt="Logo" className="h-16 w-16 rounded-lg border object-contain" />
              )}
              <label className="btn-secondary cursor-pointer">
                <Upload className="h-4 w-4" />
                Upload Logo
                <input type="file" accept="image/*" className="hidden" onChange={handleLogo} />
              </label>
            </div>
          </div>
        </div>

        <hr className="border-slate-200" />
        <h3 className="font-semibold text-slate-800">Bank Details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Bank Name</label>
            <input
              value={form.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Account Number</label>
            <input
              value={form.accountNumber}
              onChange={(e) => handleChange('accountNumber', e.target.value)}
            />
          </div>
          <div>
            <label className="label">IFSC Code</label>
            <input
              value={form.ifscCode}
              onChange={(e) => handleChange('ifscCode', e.target.value.toUpperCase())}
            />
          </div>
          <div>
            <label className="label">Branch Name</label>
            <input
              value={form.branchName}
              onChange={(e) => handleChange('branchName', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Account Holder Name</label>
            <input
              value={form.accountHolderName}
              onChange={(e) => handleChange('accountHolderName', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">UPI ID</label>
            <input
              value={form.upiId}
              onChange={(e) => handleChange('upiId', e.target.value)}
              placeholder="omthoratpatil5@oksbi"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">UPI QR Image (shown on invoice PDF)</label>
            <div className="flex items-center gap-4">
              {(form.upiQrImage || '/upi-qr.png') && (
                <img
                  src={form.upiQrImage || '/upi-qr.png'}
                  alt="UPI QR"
                  className="h-20 w-20 rounded border object-contain"
                />
              )}
              <label className="btn-secondary cursor-pointer">
                <Upload className="h-4 w-4" />
                Upload QR
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const reader = new FileReader()
                    reader.onload = () => handleChange('upiQrImage', reader.result as string)
                    reader.readAsDataURL(file)
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <hr className="border-slate-200" />
        <h3 className="font-semibold text-slate-800">Terms & Conditions (3 points on PDF)</h3>
        <textarea
          rows={4}
          value={form.termsAndConditions}
          onChange={(e) => handleChange('termsAndConditions', e.target.value)}
          placeholder="One term per line"
        />

        <div className="flex items-center gap-4">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Company Details
          </button>
          {saved && <span className="text-sm text-emerald-600">Saved successfully!</span>}
        </div>
      </form>
    </div>
  )
}
