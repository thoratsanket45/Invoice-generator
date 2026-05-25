/** Modern invoice design tokens (Zoho / Razorpay style) */
export const C = {
  primary: [37, 99, 235] as [number, number, number],
  primaryDark: [29, 78, 216] as [number, number, number],
  primaryLight: [239, 246, 255] as [number, number, number],
  primaryMuted: [219, 234, 254] as [number, number, number],
  bg: [245, 245, 245] as [number, number, number],
  card: [255, 255, 255] as [number, number, number],
  border: [218, 218, 218] as [number, number, number],
  text: [31, 41, 55] as [number, number, number],
  textMuted: [107, 114, 128] as [number, number, number],
  textLight: [156, 163, 175] as [number, number, number],
  success: [5, 150, 105] as [number, number, number],
  successBg: [236, 253, 245] as [number, number, number],
  warning: [234, 88, 12] as [number, number, number],
  warningBg: [255, 247, 237] as [number, number, number],
  danger: [220, 38, 38] as [number, number, number],
  dangerBg: [254, 242, 242] as [number, number, number],
  zebra: [249, 250, 251] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
}

export const PDF_LAYOUT = {
  margin: 12,
  pageW: 210,
  pageH: 297,
  font: 'helvetica',
  radius: 2,
}

export function contentWidth(): number {
  return PDF_LAYOUT.pageW - PDF_LAYOUT.margin * 2
}

export function formatInr(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`
}

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Unpaid'

export function getPaymentStatus(invoice: {
  totals: { finalTotal: number; invoiceBalance: number }
  settledAmount: number
}): PaymentStatus {
  const balance = invoice.totals.invoiceBalance
  const total = invoice.totals.finalTotal
  if (balance <= 0.01 || invoice.settledAmount >= total - 0.01) return 'Paid'
  if (invoice.settledAmount > 0) return 'Partially Paid'
  return 'Unpaid'
}
