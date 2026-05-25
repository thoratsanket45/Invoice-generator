import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppData, CompanyDetails, Customer, Invoice } from '../types'
import { generateInvoiceNumber, getDefaultData, loadData, saveData } from '../utils/storage'

interface AppContextValue {
  data: AppData
  refresh: () => void
  updateCompany: (company: CompanyDetails) => void
  addCustomer: (customer: Omit<Customer, 'id'>) => Customer
  updateCustomer: (customer: Customer) => void
  deleteCustomer: (id: string) => void
  saveInvoice: (invoice: Invoice) => void
  deleteInvoice: (id: string) => void
  getNextInvoiceNumber: () => string
  getCustomer: (id: string) => Customer | undefined
  getInvoice: (id: string) => Invoice | undefined
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(getDefaultData)

  const refresh = useCallback(() => {
    setData(loadData())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const persist = useCallback((next: AppData) => {
    saveData(next)
    setData(next)
  }, [])

  const updateCompany = useCallback(
    (company: CompanyDetails) => {
      persist({ ...data, company })
    },
    [data, persist]
  )

  const addCustomer = useCallback(
    (customer: Omit<Customer, 'id'>) => {
      const newCustomer: Customer = { ...customer, id: crypto.randomUUID() }
      persist({ ...data, customers: [...data.customers, newCustomer] })
      return newCustomer
    },
    [data, persist]
  )

  const updateCustomer = useCallback(
    (customer: Customer) => {
      persist({
        ...data,
        customers: data.customers.map((c) => (c.id === customer.id ? customer : c)),
      })
    },
    [data, persist]
  )

  const deleteCustomer = useCallback(
    (id: string) => {
      persist({
        ...data,
        customers: data.customers.filter((c) => c.id !== id),
      })
    },
    [data, persist]
  )

  const saveInvoice = useCallback(
    (invoice: Invoice) => {
      const exists = data.invoices.some((i) => i.id === invoice.id)
      const invoices = exists
        ? data.invoices.map((i) => (i.id === invoice.id ? invoice : i))
        : [...data.invoices, invoice]

      const lastInvoiceSeq = exists
        ? data.lastInvoiceSeq
        : Math.max(data.lastInvoiceSeq, parseSeqFromNumber(invoice.invoiceNumber))

      persist({ ...data, invoices, lastInvoiceSeq })
    },
    [data, persist]
  )

  const deleteInvoice = useCallback(
    (id: string) => {
      persist({
        ...data,
        invoices: data.invoices.filter((i) => i.id !== id),
      })
    },
    [data, persist]
  )

  const getNextInvoiceNumber = useCallback(() => {
    const next = data.lastInvoiceSeq + 1
    return generateInvoiceNumber(next)
  }, [data.lastInvoiceSeq])

  const getCustomer = useCallback(
    (id: string) => data.customers.find((c) => c.id === id),
    [data.customers]
  )

  const getInvoice = useCallback(
    (id: string) => data.invoices.find((i) => i.id === id),
    [data.invoices]
  )

  const value = useMemo(
    () => ({
      data,
      refresh,
      updateCompany,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      saveInvoice,
      deleteInvoice,
      getNextInvoiceNumber,
      getCustomer,
      getInvoice,
    }),
    [
      data,
      refresh,
      updateCompany,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      saveInvoice,
      deleteInvoice,
      getNextInvoiceNumber,
      getCustomer,
      getInvoice,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

function parseSeqFromNumber(invoiceNumber: string): number {
  const match = invoiceNumber.match(/(\d+)$/)
  return match ? parseInt(match[1], 10) : 0
}
