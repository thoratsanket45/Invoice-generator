import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Users,
  Wrench,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/invoices/new', label: 'New Invoice', icon: Plus },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/company', label: 'Company', icon: Building2 },
]

export default function Layout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-brand-900 text-white">
        <div className="flex items-center gap-3 border-b border-brand-800 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-brand-200">GST Invoice System</p>
            <h1 className="text-lg font-bold leading-tight">Dwarka Enterprises</h1>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-brand-100 hover:bg-brand-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-brand-800 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-brand-100 transition hover:bg-brand-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
          <p className="mt-3 flex items-center gap-1 text-xs text-brand-400">
            <FileText className="h-3 w-3" />
            Hardware Shop Billing
          </p>
        </div>
      </aside>

      <main className="ml-64 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}
