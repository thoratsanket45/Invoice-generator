import type { AppData, CompanyDetails, Invoice, InvoiceLineItem } from '../types'
import { calculateLineItem, calculateTotals } from './gst'

const STORAGE_KEY = 'dwarka-enterprises-invoice-data'

export const DWARKA_TERMS = [
  '1. Goods once sold will not be taken back.',
  '2. Interest @ 18% p.a. will be charged if payment is not made within due date.',
  '3. OM Enterprises reserves the right to modify prices, specifications, and terms without prior notice.',
]

export const defaultCompany: CompanyDetails = {
  companyName: 'Dwarka Enterprises',
  address: 'Shrirampur-Belapur road, Gaikwad vasti, Shrirampur 413715',
  gstin: '27CCPPT0670N1ZS',
  mobile: '+91 8379838415',
  email: 'dwarkaenterprises95@gmail.com',
  logo: '/dwarka-logo.png',
  upiQrImage: '/upi-qr.png',
  bankName: 'Bank of Baroda',
  accountNumber: '04588100010776',
  ifscCode: 'BARB0SHRIRA',
  branchName: 'Shrirampur - 413709',
  accountHolderName: 'Om Rajendra Thorat',
  upiId: 'omthoratpatil5@oksbi',
  termsAndConditions: DWARKA_TERMS.join('\n'),
}

export function getDefaultData(): AppData {
  return {
    company: { ...defaultCompany },
    customers: [],
    invoices: [],
    lastInvoiceSeq: 0,
  }
}

function migrateLineItem(item: InvoiceLineItem & { hsnSac?: string }): InvoiceLineItem {
  return calculateLineItem({
    id: item.id,
    productName: item.productName,
    quantity: item.quantity,
    price: item.price,
    taxPercent: item.taxPercent,
    unit: item.unit ?? 'Pcs.',
    discountPercent: item.discountPercent ?? 0,
  })
}

function migrateInvoice(inv: Invoice & Record<string, unknown>): Invoice {
  const invoiceDiscount = (inv.invoiceDiscount as number) ?? 0
  const settledAmount = (inv.settledAmount as number) ?? 0
  const items = (inv.items as InvoiceLineItem[]).map(migrateLineItem)

  let invoiceDateTime = inv.invoiceDateTime as string | undefined
  if (!invoiceDateTime) {
    const date = (inv.invoiceDate as string) || new Date().toISOString().split('T')[0]
    invoiceDateTime = `${date}T12:00`
  }

  const totals = calculateTotals(items, invoiceDiscount, settledAmount)

  return {
    id: inv.id as string,
    invoiceNumber: inv.invoiceNumber as string,
    invoiceDateTime,
    customerId: inv.customerId as string,
    customerName: inv.customerName as string,
    customerGstin: (inv.customerGstin as string) ?? '',
    customerMobile: (inv.customerMobile as string) ?? '',
    customerEmail: (inv.customerEmail as string) ?? '',
    billingAddress: (inv.billingAddress as string) ?? '',
    items,
    totals,
    amountInWords: (inv.amountInWords as string) ?? '',
    invoiceDiscount,
    settledAmount,
    notes: inv.notes as string | undefined,
    createdAt: (inv.createdAt as string) ?? new Date().toISOString(),
  }
}

export function loadData(): AppData {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('om-enterprises-invoice-data')
    if (!raw) return getDefaultData()
    const parsed = JSON.parse(raw) as AppData
    return {
      ...getDefaultData(),
      ...parsed,
      company: {
        ...defaultCompany,
        ...parsed.company,
        gstin: parsed.company?.gstin?.trim() || defaultCompany.gstin,
      },
      invoices: (parsed.invoices ?? []).map((i) => migrateInvoice(i as Invoice & Record<string, unknown>)),
    }
  } catch {
    return getDefaultData()
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function generateInvoiceNumber(seq: number, date: Date = new Date()): string {
  const fyStart = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1
  const fyEnd = (fyStart + 1) % 100
  const fyStartShort = fyStart % 100
  const padded = String(seq).padStart(4, '0')
  return `${padded}/${fyStartShort}-${fyEnd}`
}
