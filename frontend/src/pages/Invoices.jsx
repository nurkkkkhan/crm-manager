import { useEffect, useState } from 'react'
import api from '../api/client'
import { useT } from '../i18n'
import { money } from '../lib'
import PageHeader from '../components/PageHeader'

// Invoices are raised automatically when a deal is won; status is persisted.
export default function Invoices() {
  const { t } = useT()
  const [invoices, setInvoices] = useState([])

  function load() { api.get('/invoices').then((r) => setInvoices(r.data)) }
  useEffect(() => { load() }, [])

  const outstanding = invoices
    .filter((i) => i.status === 'pending')
    .reduce((a, i) => a + i.amount, 0)

  async function toggle(inv) {
    const status = inv.status === 'paid' ? 'pending' : 'paid'
    await api.put(`/invoices/${inv.id}`, { status })
    load()
  }

  return (
    <div>
      <PageHeader eyebrow={t('invoices.outstanding', { v: money(outstanding) })} title={t('invoices.title')} />

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-hairline bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-bg text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="px-4 py-3 font-medium">{t('col.invoice')}</th>
              <th className="px-4 py-3 font-medium">{t('col.account')}</th>
              <th className="px-4 py-3 font-medium">{t('col.amount')}</th>
              <th className="px-4 py-3 font-medium">{t('field.status')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('col.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t border-hairline hover:bg-bg/60">
                <td className="px-4 py-3 font-medium text-ink">{inv.number}</td>
                <td className="px-4 py-3 text-slate">{inv.client_name}</td>
                <td className="px-4 py-3 font-medium text-ink">{money(inv.amount)}</td>
                <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                <td className="px-4 py-3 text-right">
                  <ToggleButton status={inv.status} onClick={() => toggle(inv)} />
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate">{t('invoices.none')}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {invoices.map((inv) => (
          <div key={inv.id} className="rounded-xl border border-hairline bg-surface p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-ink">{inv.number}</div>
                <div className="text-sm text-slate">{inv.client_name}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-ink">{money(inv.amount)}</div>
                <StatusBadge status={inv.status} />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <ToggleButton status={inv.status} onClick={() => toggle(inv)} />
            </div>
          </div>
        ))}
        {invoices.length === 0 && <div className="text-sm text-slate">{t('invoices.none')}</div>}
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const { t } = useT()
  const paid = status === 'paid'
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
      paid ? 'bg-green-soft text-green' : 'bg-accent-soft text-accent'
    }`}>
      {paid ? t('invoices.paid') : t('invoices.pending')}
    </span>
  )
}

function ToggleButton({ status, onClick }) {
  const { t } = useT()
  const paid = status === 'paid'
  return (
    <button
      onClick={onClick}
      className="rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-slate hover:bg-bg hover:text-ink"
    >
      {paid ? t('invoices.markPending') : t('invoices.markPaid')}
    </button>
  )
}
