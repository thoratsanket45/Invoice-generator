import { Link, useNavigate, useParams } from 'react-router-dom'
import { Download, Edit, Printer, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { CompanyDetails, Invoice } from '../types'
import { downloadInvoicePdf } from '../utils/pdf'
import { formatAmount } from '../utils/gst'

export default function InvoiceView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getInvoice, data, deleteInvoice } = useApp()
  const invoice = id ? getInvoice(id) : undefined

  if (!invoice) {
    return (
      <div className="card text-center">
        <p className="text-slate-600">Invoice not found.</p>
        <Link to="/" className="btn-primary mt-4 inline-flex">
          Go to Dashboard
        </Link>
      </div>
    )
  }

  const handlePrint = () => window.print()

  const handlePdf = async () => {
    await downloadInvoicePdf(invoice, data.company)
  }

  const handleDelete = () => {
    if (confirm(`Delete invoice ${invoice.invoiceNumber}?`)) {
      deleteInvoice(invoice.id)
      navigate('/')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold">Invoice {invoice.invoiceNumber}</h1>
          <p className="text-slate-600">{invoice.customerName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handlePdf} className="btn-primary">
            <Download className="h-4 w-4" />
            Download PDF
          </button>
          <button type="button" onClick={handlePrint} className="btn-secondary">
            <Printer className="h-4 w-4" />
            Print
          </button>
          <Link to={`/invoices/${invoice.id}/edit`} className="btn-secondary">
            <Edit className="h-4 w-4" />
            Edit
          </Link>
          <button type="button" onClick={handleDelete} className="btn-danger">
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div id="invoice-print" className="card mx-auto max-w-4xl print:border-0 print:shadow-none">
        <InvoicePreview invoice={invoice} company={data.company} />
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #invoice-print, #invoice-print * { visibility: visible; }
          #invoice-print { position: absolute; left: 0; top: 0; width: 100%; }
          aside, .print\\:hidden { display: none !important; }
          main { margin: 0 !important; padding: 0 !important; }
        }
      `}</style>
    </div>
  )
}

function InvoicePreview({
  invoice,
  company,
}: {
  invoice: Invoice
  company: CompanyDetails
}) {
  const dateTime = new Date(invoice.invoiceDateTime).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

  return (
    <div className="space-y-0 border border-black text-xs text-black">
      <div className="grid grid-cols-3 border-b border-black">
        <span className="border-r border-black p-1">Page No. 1 of 1</span>
        <span className="border-r border-black p-1 text-center font-bold">TAX INVOICE</span>
        <span className="p-1 text-right">Original Copy</span>
      </div>

      <div className="border-b border-black p-3 text-center">
        <img
          src={company.logo || '/dwarka-logo.png'}
          alt=""
          className="mx-auto mb-2 h-24 w-auto max-w-[200px] object-contain"
        />
        <h2 className="text-lg font-bold">{company.companyName}</h2>
        <p>{company.address}</p>
        <p>
          Mobile: {company.mobile} | Email: {company.email}
        </p>
        {company.gstin && <p className="font-bold">GSTIN: {company.gstin}</p>}
      </div>

      <div className="flex justify-between border-b border-black px-2 py-1">
        <span className="font-bold">Invoice Number</span>
        <span>{invoice.invoiceNumber}</span>
      </div>
      <div className="flex justify-between border-b border-black px-2 py-1">
        <span className="font-bold">Invoice Date & Time</span>
        <span>{dateTime}</span>
      </div>

      <div className="border-b border-black p-2">
        <p className="font-bold">Billing Details</p>
        <p>GSTIN No.: {company.gstin || '27CCPPT0670N1ZS'}</p>
        <p>Name: {invoice.customerName}</p>
        {invoice.customerGstin && <p>Customer GSTIN: {invoice.customerGstin}</p>}
        <p>Mobile: {invoice.customerMobile || '-'}</p>
        <p>Address: {invoice.billingAddress}</p>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-black">
            {['Sr.', 'Item Description', 'Qty', 'Unit', 'List Price', 'Disc.', 'Tax %', 'Amount (₹)'].map(
              (h) => (
                <th key={h} className="border border-black px-1 py-1 text-center font-bold">
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={item.id}>
              <td className="border border-black px-1 py-1 text-center">{i + 1}</td>
              <td className="border border-black px-1 py-1">{item.productName}</td>
              <td className="border border-black px-1 py-1 text-right">
                {formatAmount(item.quantity, 2)}
              </td>
              <td className="border border-black px-1 py-1 text-center">{item.unit}</td>
              <td className="border border-black px-1 py-1 text-right">
                {formatAmount(item.price, 2)}
              </td>
              <td className="border border-black px-1 py-1 text-right">
                {formatAmount(item.discountPercent, 2)} (%)
              </td>
              <td className="border border-black px-1 py-1 text-right">
                {formatAmount(item.taxPercent, 2)}
              </td>
              <td className="border border-black px-1 py-1 text-right">
                {formatAmount(item.total, 2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end border-b border-black">
        <span className="w-32 border-l border-black p-1 text-right font-bold">Total</span>
        <span className="w-28 border-l border-black p-1 text-right font-bold">
          {formatAmount(invoice.totals.finalTotal, 2)}
        </span>
      </div>

      <div className="border-b border-black p-2">
        <span className="font-bold">Amount in words: </span>
        {invoice.amountInWords}
      </div>

      <div className="grid grid-cols-3 border-t border-black">
        <div className="border-r border-black p-2 text-[10px]">
          <p className="font-bold">Terms and Conditions</p>
          <p>1. Goods once sold will not be taken back.</p>
          <p>2. Interest @ 18% p.a. if payment not made within due date.</p>
          <p>3. OM Enterprises reserves the right to modify prices, specifications, and terms without prior notice.</p>
        </div>
        <div className="border-r border-black p-2 text-center">
          <img
            src={company.upiQrImage || '/upi-qr.png'}
            alt="UPI QR"
            className="mx-auto h-36 w-36 object-contain"
          />
          <p className="text-[10px]">UPI: {company.upiId}</p>
        </div>
        <div className="p-2 text-right">
          <p>For {company.companyName}</p>
          <p className="mt-12">Signature</p>
        </div>
      </div>
    </div>
  )
}
