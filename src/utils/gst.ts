import type { InvoiceLineItem, InvoiceTotals, TaxSlabSummary } from '../types'

export interface LineItemInput {
  productName: string
  quantity: number
  price: number
  taxPercent: number
  unit?: string
  discountPercent?: number
  id?: string
}

export function calculateLineItem(input: LineItemInput): InvoiceLineItem {
  const {
    productName,
    quantity,
    price,
    taxPercent,
    unit = 'Pcs.',
    discountPercent = 0,
    id,
  } = input

  const gross = quantity * price
  const discountAmount = (gross * discountPercent) / 100
  const taxableAmount = gross - discountAmount
  const taxAmount = (taxableAmount * taxPercent) / 100
  const cgst = taxAmount / 2
  const sgst = taxAmount / 2
  const total = taxableAmount + taxAmount

  return {
    id: id ?? crypto.randomUUID(),
    productName,
    quantity,
    unit,
    price,
    discountPercent,
    taxPercent,
    taxableAmount: round2(taxableAmount),
    discountAmount: round2(discountAmount),
    cgst: round2(cgst),
    sgst: round2(sgst),
    taxAmount: round2(taxAmount),
    total: round2(total),
  }
}

export function calculateTotals(
  items: InvoiceLineItem[],
  invoiceDiscount = 0,
  settledAmount = 0
): InvoiceTotals {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  const lineDiscount = items.reduce((sum, item) => sum + item.discountAmount, 0)
  const taxableAmount = items.reduce((sum, item) => sum + item.taxableAmount, 0)
  const totalCgst = items.reduce((sum, item) => sum + item.cgst, 0)
  const totalSgst = items.reduce((sum, item) => sum + item.sgst, 0)
  const totalTax = items.reduce((sum, item) => sum + item.taxAmount, 0)
  const grandTotal = items.reduce((sum, item) => sum + item.total, 0)
  const finalTotal = round2(grandTotal - invoiceDiscount)
  const invoiceBalance = round2(Math.max(0, finalTotal - settledAmount))

  const slabMap = new Map<number, TaxSlabSummary>()
  for (const item of items) {
    if (item.taxPercent <= 0) continue
    const existing = slabMap.get(item.taxPercent) ?? {
      taxPercent: item.taxPercent,
      taxableAmount: 0,
      cgst: 0,
      sgst: 0,
    }
    existing.taxableAmount += item.taxableAmount
    existing.cgst += item.cgst
    existing.sgst += item.sgst
    slabMap.set(item.taxPercent, existing)
  }

  const taxSlabs = [...slabMap.values()].map((s) => ({
    taxPercent: s.taxPercent,
    taxableAmount: round2(s.taxableAmount),
    cgst: round2(s.cgst),
    sgst: round2(s.sgst),
  }))

  return {
    subtotal: round2(subtotal),
    lineDiscount: round2(lineDiscount),
    taxableAmount: round2(taxableAmount),
    totalCgst: round2(totalCgst),
    totalSgst: round2(totalSgst),
    totalTax: round2(totalTax),
    grandTotal: round2(grandTotal),
    invoiceDiscount: round2(invoiceDiscount),
    finalTotal,
    settledAmount: round2(settledAmount),
    invoiceBalance,
    taxSlabs,
  }
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatAmount(amount: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}
