export interface CompanyDetails {
  companyName: string
  address: string
  gstin: string
  mobile: string
  email: string
  logo: string
  upiQrImage: string
  bankName: string
  accountNumber: string
  ifscCode: string
  branchName: string
  accountHolderName: string
  upiId: string
  termsAndConditions: string
}

export interface Customer {
  id: string
  name: string
  gstin: string
  mobile: string
  email: string
  billingAddress: string
  shippingAddress: string
}

export interface InvoiceLineItem {
  id: string
  productName: string
  quantity: number
  unit: string
  price: number
  discountPercent: number
  taxPercent: number
  taxableAmount: number
  discountAmount: number
  cgst: number
  sgst: number
  taxAmount: number
  total: number
}

export interface TaxSlabSummary {
  taxPercent: number
  taxableAmount: number
  cgst: number
  sgst: number
}

export interface InvoiceTotals {
  subtotal: number
  lineDiscount: number
  taxableAmount: number
  totalCgst: number
  totalSgst: number
  totalTax: number
  grandTotal: number
  invoiceDiscount: number
  finalTotal: number
  settledAmount: number
  invoiceBalance: number
  taxSlabs: TaxSlabSummary[]
}

export interface Invoice {
  id: string
  invoiceNumber: string
  invoiceDateTime: string
  customerId: string
  customerName: string
  customerGstin: string
  customerMobile: string
  customerEmail: string
  billingAddress: string
  items: InvoiceLineItem[]
  totals: InvoiceTotals
  amountInWords: string
  invoiceDiscount: number
  settledAmount: number
  notes?: string
  createdAt: string
}

export interface AppData {
  company: CompanyDetails
  customers: Customer[]
  invoices: Invoice[]
  lastInvoiceSeq: number
}
