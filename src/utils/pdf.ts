import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { CompanyDetails, Invoice } from '../types'
import { formatAmount } from './gst'
import { resolveImageSrc } from './images'
import { DWARKA_TERMS } from './storage'
import {
  C,
  PDF_LAYOUT,
  contentWidth,
  formatInr,
  getPaymentStatus,
  type PaymentStatus,
} from './pdfTheme'

const { margin: M, pageW: PW, pageH: PAGE_H, font: FONT } = PDF_LAYOUT
const CW = contentWidth()

export async function downloadInvoicePdf(
  invoice: Invoice,
  company: CompanyDetails
): Promise<void> {
  const logoSrc = company.logo ? await resolveImageSrc(company.logo) : ''
  const qrSrc = company.upiQrImage ? await resolveImageSrc(company.upiQrImage) : ''

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const status = getPaymentStatus(invoice)

  const drawPageChrome = (page: number, total: number) => {
    doc.setFontSize(8)
    doc.setTextColor(...C.textLight)
    doc.setFont(FONT, 'normal')
    doc.text(`Page ${page} of ${total}`, PW - M, PAGE_H - 6, { align: 'right' })
    doc.setTextColor(...C.text)
  }

  let y = drawHeader(doc, company, invoice, logoSrc, status)

  if (status === 'Paid') {
    drawPaidStamp(doc)
  }

  y = drawCustomerCard(doc, y, invoice, company)
  y = drawItemsTable(doc, y, invoice)

  const summaryStart = y + 4
  y = drawSummarySection(doc, summaryStart, invoice)
  y = drawAmountWordsStrip(doc, y, invoice.amountInWords)
  y = drawPaymentCard(doc, y, company, qrSrc)
  y = drawSignatureBlock(doc, y, company)
  drawTermsAndFooter(doc, y, company, invoice)

  const totalPages = doc.getNumberOfPages()
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p)
    drawPageChrome(p, totalPages)
    if (p === 1 && logoSrc) {
      drawWatermark(doc, logoSrc)
    }
  }

  doc.save(`${invoice.invoiceNumber.replace(/[/\\]/g, '-')}.pdf`)
}

/* ─── Header ─── */
function drawHeader(
  doc: jsPDF,
  company: CompanyDetails,
  invoice: Invoice,
  logoSrc: string,
  status: PaymentStatus
): number {
  const headerH = 48
  fillRect(doc, M, M, CW, headerH, C.primaryLight)
  lineBottom(doc, M, M + headerH, CW, C.border)

  const leftW = CW * 0.55
  let ly = M + 6

  if (logoSrc) {
    try {
      doc.addImage(logoSrc, 'PNG', M + 4, ly, 22, 22)
      ly += 1
    } catch {
      /* skip */
    }
  }

  const textX = logoSrc ? M + 30 : M + 4
  doc.setTextColor(...C.text)
  doc.setFont(FONT, 'bold')
  doc.setFontSize(18)
  doc.text(company.companyName || 'Dwarka Enterprises', textX, ly + 6)

  doc.setFont(FONT, 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...C.textMuted)
  let ty = ly + 11
  const addr = doc.splitTextToSize(company.address || '', leftW - 32)
  doc.text(addr, textX, ty)
  ty += addr.length * 3.2 + 1

  if (company.gstin?.trim()) {
    doc.setFont(FONT, 'bold')
    doc.setTextColor(...C.text)
    doc.setFontSize(8)
    doc.text(`GSTIN  ${company.gstin}`, textX, ty)
    ty += 4
  }

  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.textMuted)
  doc.setFontSize(8)
  doc.text(`${company.mobile}  •  ${company.email}`, textX, ty)

  const cardX = M + leftW + 4
  const cardW = CW - leftW - 4
  const cardY = M + 5
  const cardH = headerH - 10
  fillRounded(doc, cardX, cardY, cardW, cardH, C.white, C.border)

  drawBadge(doc, cardX + cardW - 2, cardY + 6, 'TAX INVOICE')

  doc.setFont(FONT, 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...C.textMuted)
  let cy = cardY + 14
  const metaRows: [string, string][] = [
    ['Invoice No.', invoice.invoiceNumber],
    ['Date & Time', formatDateTime(invoice.invoiceDateTime)],
    ['Payment', status],
    ['Due Amount', formatInr(invoice.totals.invoiceBalance)],
  ]
  metaRows.forEach(([label, value], i) => {
    doc.setTextColor(...C.textMuted)
    doc.text(label, cardX + 5, cy)
    doc.setFont(FONT, i === 2 ? 'bold' : 'normal')
    doc.setTextColor(...(i === 2 ? statusColor(status) : C.text))
    doc.text(value, cardX + cardW - 5, cy, { align: 'right' })
    doc.setFont(FONT, 'normal')
    cy += 5.2
  })

  return M + headerH + 6
}

function drawBadge(doc: jsPDF, rightX: number, y: number, text: string) {
  const padX = 4
  doc.setFontSize(7)
  doc.setFont(FONT, 'bold')
  const tw = doc.getTextWidth(text) + padX * 2
  const bx = rightX - tw
  const bh = 6
  fillRounded(doc, bx, y - 4, tw, bh, C.primary, C.primary)
  doc.setTextColor(...C.white)
  doc.text(text, bx + padX, y)
  doc.setTextColor(...C.text)
}

function statusColor(status: PaymentStatus): [number, number, number] {
  if (status === 'Paid') return C.success
  if (status === 'Partially Paid') return C.warning
  return C.danger
}

/* ─── Billing details card ─── */
function drawCustomerCard(
  doc: jsPDF,
  y: number,
  invoice: Invoice,
  company: CompanyDetails
): number {
  const sellerGstin = company.gstin?.trim() || '27CCPPT0670N1ZS'
  const cardH = 34
  fillRounded(doc, M, y, CW, cardH, C.bg, C.border)

  doc.setFillColor(...C.primary)
  doc.circle(M + 8, y + 10, 3, 'F')
  doc.setTextColor(...C.white)
  doc.setFontSize(7)
  doc.setFont(FONT, 'bold')
  doc.text('C', M + 7.1, y + 11)

  doc.setTextColor(...C.text)
  doc.setFontSize(11)
  doc.setFont(FONT, 'bold')
  doc.text('Billing Details', M + 14, y + 8)

  const col1 = M + 14
  let row = y + 14

  row = drawBillingLine(doc, col1, row, 'GSTIN No.', sellerGstin)
  row = drawBillingLine(doc, col1, row, 'Name', invoice.customerName)

  if (invoice.customerGstin?.trim()) {
    row = drawBillingLine(doc, col1, row, 'Customer GSTIN', invoice.customerGstin)
  }

  doc.setFontSize(9)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.text)
  doc.text(
    `${invoice.customerMobile || '—'}  •  ${invoice.customerEmail || '—'}`,
    col1,
    row
  )
  row += 4.5
  const addr = doc.splitTextToSize(invoice.billingAddress || '—', CW - 20)
  doc.text(addr, col1, row)

  return y + cardH + 5
}

function drawBillingLine(
  doc: jsPDF,
  x: number,
  y: number,
  label: string,
  value: string
): number {
  doc.setFontSize(9)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.text)
  const text = `${label}: ${value}`
  doc.text(text, x, y)
  return y + 4.5
}

/* ─── Items table ─── */
function drawItemsTable(doc: jsPDF, y: number, invoice: Invoice): number {
  const showDiscount = invoice.items.some((i) => i.discountPercent > 0)

  const head = showDiscount
    ? [['#', 'Item Description', 'Qty', 'Unit', 'Rate', 'Disc.', 'Tax', 'Amount']]
    : [['#', 'Item Description', 'Qty', 'Unit', 'Rate', 'Tax', 'Amount']]

  const body = invoice.items.map((item, i) => {
    const base = [
      String(i + 1),
      item.productName,
      formatAmount(item.quantity, 2),
      item.unit || 'Pcs.',
      formatInr(item.price),
      `${item.taxPercent}%`,
      formatInr(item.total),
    ]
    if (showDiscount) {
      base.splice(5, 0, item.discountPercent > 0 ? `${item.discountPercent}%` : '—')
    }
    return base
  })

  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    tableWidth: CW,
    head,
    body,
    theme: 'plain',
    showHead: 'everyPage',
    headStyles: {
      fillColor: C.primary,
      textColor: C.white,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
      lineWidth: 0,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: C.text,
      cellPadding: { top: 3.5, bottom: 3.5, left: 3, right: 3 },
      lineColor: C.border,
      lineWidth: { bottom: 0.15 },
    },
    alternateRowStyles: { fillColor: C.zebra },
    columnStyles: buildColumnStyles(showDiscount),
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        doc.setFillColor(...C.primaryLight)
        doc.rect(0, 0, PW, 14, 'F')
        doc.setFontSize(9)
        doc.setTextColor(...C.primary)
        doc.setFont(FONT, 'bold')
        doc.text('Dwarka Enterprises — Invoice (continued)', M, 9)
      }
    },
  })

  return (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 2
}

function buildColumnStyles(showDiscount: boolean): Record<number, object> {
  if (showDiscount) {
    return {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 48, halign: 'left' },
      2: { cellWidth: 14, halign: 'center' },
      3: { cellWidth: 12, halign: 'center' },
      4: { cellWidth: 22, halign: 'right' },
      5: { cellWidth: 14, halign: 'center' },
      6: { cellWidth: 12, halign: 'center' },
      7: { cellWidth: 26, halign: 'right', fontStyle: 'bold' },
    }
  }
  return {
    0: { cellWidth: 8, halign: 'center' },
    1: { cellWidth: 58, halign: 'left' },
    2: { cellWidth: 16, halign: 'center' },
    3: { cellWidth: 14, halign: 'center' },
    4: { cellWidth: 24, halign: 'right' },
    5: { cellWidth: 14, halign: 'center' },
    6: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
  }
}

/* ─── Summary ─── */
function drawSummarySection(doc: jsPDF, y: number, invoice: Invoice): number {
  const boxW = 88
  const boxX = M + CW - boxW
  const rows: [string, string, boolean?][] = [
    ['Subtotal', formatInr(invoice.totals.taxableAmount)],
    ['CGST', formatInr(invoice.totals.totalCgst)],
    ['SGST', formatInr(invoice.totals.totalSgst)],
  ]
  if (invoice.invoiceDiscount > 0) {
    rows.push(['Discount', `-${formatInr(invoice.invoiceDiscount)}`])
  }
  rows.push(['Grand Total', formatInr(invoice.totals.finalTotal), true])

  const rowH = 7
  const boxH = rows.length * rowH + 6
  fillRounded(doc, boxX, y, boxW, boxH, C.white, C.border)

  doc.setFontSize(10)
  doc.setFont(FONT, 'bold')
  doc.setTextColor(...C.text)
  doc.text('Tax Summary', boxX + 5, y + 6)

  let ry = y + 12
  rows.forEach(([label, value, highlight]) => {
    if (highlight) {
      fillRect(doc, boxX + 2, ry - 4.5, boxW - 4, rowH, C.primaryLight)
    }
    doc.setFontSize(highlight ? 11 : 9)
    doc.setFont(FONT, highlight ? 'bold' : 'normal')
    doc.setTextColor(...(highlight ? C.primaryDark : C.textMuted))
    doc.text(label, boxX + 5, ry)
    doc.setTextColor(...(highlight ? C.primaryDark : C.text))
    doc.text(value, boxX + boxW - 5, ry, { align: 'right' })
    ry += rowH
  })

  const taxNoteY = y
  const taxParts: string[] = []
  invoice.totals.taxSlabs.forEach((s) => {
    taxParts.push(`@${s.taxPercent}% taxable ${formatInr(s.taxableAmount)}`)
  })
  if (taxParts.length) {
    doc.setFontSize(7.5)
    doc.setFont(FONT, 'normal')
    doc.setTextColor(...C.textMuted)
    const note = taxParts.join('  •  ')
    const wrapped = doc.splitTextToSize(note, CW - boxW - 8)
    doc.text(wrapped, M, taxNoteY + 8)
  }

  return y + boxH + 4
}

function drawAmountWordsStrip(doc: jsPDF, y: number, words: string): number {
  const h = 10
  fillRect(doc, M, y, CW, h, C.primaryMuted)
  lineBottom(doc, M, y + h, CW, C.border)
  doc.setFontSize(9)
  doc.setFont(FONT, 'italic')
  doc.setTextColor(...C.textMuted)
  doc.text('Amount in words:', M + 4, y + 5)
  doc.setTextColor(...C.text)
  doc.setFont(FONT, 'bolditalic')
  const wrapped = doc.splitTextToSize(words, CW - 42)
  doc.text(wrapped, M + 38, y + 5)
  return y + h + 5
}

/* ─── Payment card ─── */
function drawPaymentCard(
  doc: jsPDF,
  y: number,
  company: CompanyDetails,
  qrSrc: string
): number {
  const cardH = 42
  fillRounded(doc, M, y, CW, cardH, C.white, C.border)

  doc.setFontSize(11)
  doc.setFont(FONT, 'bold')
  doc.setTextColor(...C.text)
  doc.text('Scan & Pay', M + 5, y + 7)

  const qrSize = 30
  const qrX = M + 6
  const qrY = y + 10
  if (qrSrc) {
    try {
      fillRounded(doc, qrX - 1, qrY - 1, qrSize + 2, qrSize + 2, C.bg, C.border)
      doc.addImage(qrSrc, 'PNG', qrX, qrY, qrSize, qrSize)
    } catch {
      /* skip */
    }
  }

  const detailX = M + 44
  doc.setFontSize(8)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.textMuted)
  doc.text('UPI / Bank Transfer', detailX, y + 10)
  if (company.upiId) {
    doc.setFont(FONT, 'bold')
    doc.setTextColor(...C.primary)
    doc.setFontSize(9)
    doc.text(`UPI  ${company.upiId}`, detailX, y + 15)
  }

  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.text)
  doc.setFontSize(8)
  let by = y + 20
  ;[
    `Account Holder: ${company.accountHolderName}`,
    `A/c No: ${company.accountNumber}`,
    `${company.bankName}  •  IFSC ${company.ifscCode}`,
    `Branch: ${company.branchName}`,
  ].forEach((line) => {
    doc.text(line, detailX, by)
    by += 4
  })

  return y + cardH + 5
}

function drawSignatureBlock(doc: jsPDF, y: number, company: CompanyDetails): number {
  const blockW = 70
  const blockX = M + CW - blockW
  doc.setDrawColor(...C.border)
  doc.setLineWidth(0.3)
  doc.line(blockX, y + 14, blockX + blockW, y + 14)
  doc.setFontSize(8)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.textMuted)
  doc.text('Authorised Signatory', blockX + blockW, y + 18, { align: 'right' })
  doc.setFont(FONT, 'bold')
  doc.setTextColor(...C.text)
  doc.setFontSize(9)
  doc.text(`For ${company.companyName}`, blockX + blockW, y + 8, { align: 'right' })
  doc.setFontSize(7)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.textLight)
  doc.text('(Company Stamp)', blockX + blockW, y + 22, { align: 'right' })
  return y + 26
}

function drawTermsAndFooter(
  doc: jsPDF,
  y: number,
  company: CompanyDetails,
  invoice: Invoice
) {
  const footerTop = Math.min(y, PAGE_H - 52)
  lineTop(doc, M, footerTop, CW, C.border)

  doc.setFontSize(8)
  doc.setFont(FONT, 'bold')
  doc.setTextColor(...C.text)
  doc.text('Terms & Conditions', M, footerTop + 5)

  const terms = company.termsAndConditions?.trim()
    ? company.termsAndConditions.split('\n').filter(Boolean)
    : DWARKA_TERMS

  doc.setFont(FONT, 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(...C.textMuted)
  let ty = footerTop + 9
  terms.slice(0, 3).forEach((t) => {
    const w = doc.splitTextToSize(t, CW * 0.62)
    doc.text(w, M, ty)
    ty += w.length * 2.8 + 0.5
  })

  const thanksX = M + CW * 0.65
  doc.setFontSize(10)
  doc.setFont(FONT, 'bold')
  doc.setTextColor(...C.primary)
  doc.text('Thank you for your business!', thanksX, footerTop + 6)

  doc.setFontSize(8)
  doc.setFont(FONT, 'normal')
  doc.setTextColor(...C.textMuted)
  doc.text('For support:', thanksX, footerTop + 12)
  doc.setTextColor(...C.text)
  doc.text(company.mobile, thanksX, footerTop + 16)
  doc.text(company.email, thanksX, footerTop + 20)

  const settled = invoice.settledAmount
  const balance = invoice.totals.invoiceBalance
  doc.setFontSize(7)
  doc.setTextColor(...C.textLight)
  doc.text(
    `Settled: ${formatInr(settled)}  •  Balance: ${formatInr(balance)}`,
    M,
    PAGE_H - 10
  )
  doc.text('Generated by Dwarka Enterprises Billing', PW / 2, PAGE_H - 10, {
    align: 'center',
  })
}

/* ─── Decorations ─── */
function drawPaidStamp(doc: jsPDF) {
  doc.setTextColor(16, 185, 129)
  doc.setFontSize(28)
  doc.setFont(FONT, 'bold')
  doc.text('PAID', PW / 2 + 20, PAGE_H / 2, { align: 'center', angle: 35 })
  doc.setTextColor(...C.text)
}

function drawWatermark(doc: jsPDF, logoSrc: string) {
  try {
    doc.setGState(new (doc as jsPDF & { GState: new (o: object) => object }).GState({ opacity: 0.06 }))
    doc.addImage(logoSrc, 'PNG', PW / 2 - 25, PAGE_H / 2 - 25, 50, 50)
    doc.setGState(new (doc as jsPDF & { GState: new (o: object) => object }).GState({ opacity: 1 }))
  } catch {
    /* GState may be unavailable in some builds */
  }
}

/* ─── Primitives ─── */
function fillRect(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  color: [number, number, number]
) {
  doc.setFillColor(...color)
  doc.rect(x, y, w, h, 'F')
}

function fillRounded(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: [number, number, number],
  border?: [number, number, number]
) {
  doc.setFillColor(...fill)
  doc.roundedRect(x, y, w, h, PDF_LAYOUT.radius, PDF_LAYOUT.radius, 'F')
  if (border) {
    doc.setDrawColor(...border)
    doc.setLineWidth(0.2)
    doc.roundedRect(x, y, w, h, PDF_LAYOUT.radius, PDF_LAYOUT.radius, 'S')
  }
}

function lineBottom(doc: jsPDF, x: number, y: number, w: number, color: [number, number, number]) {
  doc.setDrawColor(...color)
  doc.setLineWidth(0.2)
  doc.line(x, y, x + w, y)
}

function lineTop(doc: jsPDF, x: number, y: number, w: number, color: [number, number, number]) {
  doc.setDrawColor(...color)
  doc.setLineWidth(0.2)
  doc.line(x, y, x + w, y)
}

function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}
