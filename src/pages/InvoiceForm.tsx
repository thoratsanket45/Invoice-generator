import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Save, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Invoice, InvoiceLineItem } from '../types'
import { amountInWords } from '../utils/amountInWords'
import { calculateLineItem, calculateTotals, formatCurrency } from '../utils/gst'

const emptyLine = (): InvoiceLineItem =>
  calculateLineItem({ productName: '', quantity: 1, price: 0, taxPercent: 18 })

function nowDateTimeLocal(): string {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function InvoiceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, getInvoice, getNextInvoiceNumber, saveInvoice, getCustomer } = useApp()

  const existing = id ? getInvoice(id) : undefined
  const isEdit = Boolean(existing)

  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [invoiceDateTime, setInvoiceDateTime] = useState(nowDateTimeLocal())
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState<InvoiceLineItem[]>([emptyLine()])
  const [invoiceDiscount, setInvoiceDiscount] = useState(0)
  const [settledAmount, setSettledAmount] = useState(0)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setInvoiceNumber(existing.invoiceNumber)
      setInvoiceDateTime(existing.invoiceDateTime.slice(0, 16))
      setCustomerId(existing.customerId)
      setItems(existing.items)
      setInvoiceDiscount(existing.invoiceDiscount ?? 0)
      setSettledAmount(existing.settledAmount ?? 0)
      setNotes(existing.notes ?? '')
    } else {
      setInvoiceNumber(getNextInvoiceNumber())
    }
  }, [existing, getNextInvoiceNumber])

  const customer = customerId ? getCustomer(customerId) : undefined

  const totals = useMemo(
    () => calculateTotals(items, invoiceDiscount, settledAmount),
    [items, invoiceDiscount, settledAmount]
  )
  const words = useMemo(() => amountInWords(totals.finalTotal), [totals.finalTotal])

  const updateItem = (index: number, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item
        const merged = { ...item, ...patch }
        return calculateLineItem({
          id: merged.id,
          productName: merged.productName,
          quantity: Number(merged.quantity) || 0,
          price: Number(merged.price) || 0,
          taxPercent: Number(merged.taxPercent) || 0,
          unit: merged.unit,
          discountPercent: Number(merged.discountPercent) || 0,
        })
      })
    )
  }

  const addRow = () => setItems((prev) => [...prev, emptyLine()])

  const removeRow = (index: number) => {
    if (items.length <= 1) return
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerId || !customer) {
      alert('Please select a customer')
      return
    }
    if (items.some((i) => !i.productName.trim())) {
      alert('Please enter product names for all items')
      return
    }

    const invoice: Invoice = {
      id: existing?.id ?? crypto.randomUUID(),
      invoiceNumber,
      invoiceDateTime,
      customerId,
      customerName: customer.name,
      customerGstin: customer.gstin,
      customerMobile: customer.mobile,
      customerEmail: customer.email,
      billingAddress: customer.billingAddress,
      items,
      totals,
      amountInWords: words,
      invoiceDiscount,
      settledAmount,
      notes,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }

    saveInvoice(invoice)
    navigate(`/invoices/${invoice.id}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{isEdit ? 'Edit Invoice' : 'Create Invoice'}</h1>
          <p className="text-slate-600">Dwarka Enterprises — customer pickup from shop</p>
        </div>
        <Link to="/" className="btn-secondary">
          Back to Dashboard
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label">Invoice Number</label>
            <input value={invoiceNumber} readOnly className="bg-slate-50" />
          </div>
          <div>
            <label className="label">Invoice Date & Time *</label>
            <input
              type="datetime-local"
              value={invoiceDateTime}
              onChange={(e) => setInvoiceDateTime(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Customer *</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Select customer</option>
              {data.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {customer && (
          <div className="card text-sm text-slate-600">
            <strong className="text-slate-800">Billing Details</strong>
            <br />
            GSTIN No.: {data.company.gstin || '27CCPPT0670N1ZS'}
            <br />
            Name: {customer.name}
            {customer.gstin && (
              <>
                <br />
                Customer GSTIN: {customer.gstin}
              </>
            )}
            <br />
            {customer.billingAddress}
          </div>
        )}

        <div className="card overflow-x-auto">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Products</h2>
            <button type="button" onClick={addRow} className="btn-secondary text-xs">
              <Plus className="h-3 w-3" />
              Add Row
            </button>
          </div>
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead>
              <tr className="border border-slate-300 text-slate-700">
                <th className="border border-slate-200 px-2 py-2">Sr.</th>
                <th className="min-w-[140px] border border-slate-200 px-2 py-2">Item Description</th>
                <th className="border border-slate-200 px-2 py-2">Qty</th>
                <th className="border border-slate-200 px-2 py-2">Unit</th>
                <th className="border border-slate-200 px-2 py-2">List Price</th>
                <th className="border border-slate-200 px-2 py-2">Disc. %</th>
                <th className="border border-slate-200 px-2 py-2">Tax %</th>
                <th className="border border-slate-200 px-2 py-2">Amount (₹)</th>
                <th className="border border-slate-200 px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="border border-slate-200 px-2 py-2 text-center">{index + 1}</td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input
                      className="table-input"
                      value={item.productName}
                      onChange={(e) => updateItem(index, { productName: e.target.value })}
                      required
                    />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="table-input w-16"
                      value={item.quantity || ''}
                      onChange={(e) =>
                        updateItem(index, { quantity: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <select
                      className="table-input w-16"
                      value={item.unit}
                      onChange={(e) => updateItem(index, { unit: e.target.value })}
                    >
                      {['Pcs.', 'Kg', 'Box', 'Bag', 'Ltr', 'Mtr', 'Set'].map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="table-input w-20"
                      value={item.price || ''}
                      onChange={(e) =>
                        updateItem(index, { price: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="table-input w-16"
                      value={item.discountPercent || ''}
                      onChange={(e) =>
                        updateItem(index, {
                          discountPercent: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <select
                      className="table-input w-16"
                      value={item.taxPercent}
                      onChange={(e) =>
                        updateItem(index, { taxPercent: parseFloat(e.target.value) })
                      }
                    >
                      {[0, 5, 12, 18, 28].map((t) => (
                        <option key={t} value={t}>
                          {t}%
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-slate-200 px-2 py-2 text-right font-medium">
                    {formatCurrency(item.total)}
                  </td>
                  <td className="border border-slate-200 px-2 py-2">
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      className="text-red-500"
                      disabled={items.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-4">
            <div>
              <label className="label">Invoice-level Discount (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={invoiceDiscount || ''}
                onChange={(e) => setInvoiceDiscount(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="label">Settled by Bank (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={settledAmount || ''}
                onChange={(e) => setSettledAmount(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="label">Notes (optional)</label>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <div className="card space-y-2">
            <div className="flex justify-between text-sm">
              <span>Total CGST</span>
              <span>{formatCurrency(totals.totalCgst)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Total SGST</span>
              <span>{formatCurrency(totals.totalSgst)}</span>
            </div>
            {invoiceDiscount > 0 && (
              <div className="flex justify-between text-sm text-red-600">
                <span>Discount</span>
                <span>- {formatCurrency(invoiceDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold">
              <span>Total</span>
              <span className="text-brand-700">{formatCurrency(totals.finalTotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Invoice Balance</span>
              <span>{formatCurrency(totals.invoiceBalance)}</span>
            </div>
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
              <span className="font-medium text-slate-700">Amount in Words:</span>
              <p className="mt-1 text-slate-600">{words}</p>
            </div>
          </div>
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" />
          {isEdit ? 'Update Invoice' : 'Save Invoice'}
        </button>
      </form>
    </div>
  )
}
