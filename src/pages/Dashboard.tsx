import { Link } from 'react-router-dom'
import { FileText, IndianRupee, Plus, Search, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { formatCurrency } from '../utils/gst'

export default function Dashboard() {
  const { data } = useApp()
  const [search, setSearch] = useState('')

  const stats = useMemo(() => {
    const totalInvoices = data.invoices.length
    const totalSales = data.invoices.reduce(
      (s, i) => s + (i.totals.finalTotal ?? i.totals.grandTotal),
      0
    )

    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthlyRevenue = data.invoices
      .filter((i) => new Date(i.invoiceDateTime) >= monthStart)
      .reduce((s, i) => s + (i.totals.finalTotal ?? i.totals.grandTotal), 0)

    return { totalInvoices, totalSales, monthlyRevenue }
  }, [data.invoices])

  const recentInvoices = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...data.invoices]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter(
        (i) =>
          !q ||
          i.invoiceNumber.toLowerCase().includes(q) ||
          i.customerName.toLowerCase().includes(q)
      )
      .slice(0, 20)
  }, [data.invoices, search])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Welcome to Dwarka Enterprises billing</p>
        </div>
        <Link to="/invoices/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Invoice
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Invoices"
          value={String(stats.totalInvoices)}
          icon={FileText}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Sales"
          value={formatCurrency(stats.totalSales)}
          icon={IndianRupee}
          color="bg-emerald-500"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={TrendingUp}
          color="bg-violet-500"
        />
      </div>

      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Recent Invoices</h2>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search invoice..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9"
            />
          </div>
        </div>

        {recentInvoices.length === 0 ? (
          <p className="py-8 text-center text-slate-500">
            No invoices yet. Create your first invoice.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="pb-3 pr-4 font-medium">Invoice #</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100">
                    <td className="py-3 pr-4 font-medium">{inv.invoiceNumber}</td>
                    <td className="py-3 pr-4">{inv.customerName}</td>
                    <td className="py-3 pr-4">
                      {new Date(inv.invoiceDateTime).toLocaleString('en-IN', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3 pr-4">
                      {formatCurrency(inv.totals.finalTotal ?? inv.totals.grandTotal)}
                    </td>
                    <td className="py-3">
                      <Link
                        to={`/invoices/${inv.id}`}
                        className="text-brand-600 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-slate-600">{title}</p>
        <p className="text-xl font-bold">{value}</p>
      </div>
    </div>
  )
}
