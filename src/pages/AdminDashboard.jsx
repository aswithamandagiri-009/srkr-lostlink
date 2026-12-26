import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Eye,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useItems } from '../context/ItemsContext'
import StatusBadge from '../components/StatusBadge'
import SearchBar from '../components/SearchBar'

const filterTabs = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
  { value: 'claimed', label: 'Claimed' },
]

function AdminRow({ item, busy, onApprove, onReject, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const status = item.status ?? item.type

  const handleDelete = async () => {
    await onDelete(item.id)
    setConfirmDelete(false)
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-navy-100/60 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge type={status} />
            <h2 className="truncate text-base font-bold text-navy-900">{item.title}</h2>
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-600">
              {item.category}
            </span>
          </div>
          <p className="text-xs text-navy-600">
            Location: <strong className="text-navy-800">{item.location}</strong> · Date:{' '}
            <strong className="text-navy-800">{item.date}</strong>
          </p>
          <p className="text-xs text-navy-500">
            Reported by:{' '}
            <strong className="text-navy-700">{item.contactName}</strong>
            {item.contactBranch ? ` (${item.contactBranch}` : ''}
            {item.contactBranch && item.contactRegNo
              ? ` · ${item.contactRegNo})`
              : item.contactBranch
                ? ')'
                : ''}
            {item.contactPhone ? ` · ${item.contactPhone}` : ''}
          </p>
          {(status === 'pending' || status === 'claimed') && item.claim?.name && (
            <p className="text-xs font-medium text-navy-700">
              {status === 'pending' ? 'Pending request from' : 'Claimed by'}:{' '}
              <strong>{item.claim.name}</strong>
              {item.claim.regNo ? ` (${item.claim.regNo})` : ''}
              {item.claim.phone ? ` · ${item.claim.phone}` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/item/${item.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-3.5 py-2 text-xs font-bold text-navy-800 hover:border-lavender-400 hover:bg-lavender-50"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>

          {status === 'pending' && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onApprove(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Check className="h-3.5 w-3.5" />
                Approve
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onReject(item.id, item.type)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            </>
          )}

          {status === 'claimed' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onReject(item.id, item.type)}
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-3.5 py-2 text-xs font-bold text-navy-700 hover:bg-navy-50 disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reopen
            </button>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="rounded-full bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {busy ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-navy-200 px-3 py-2 text-xs font-semibold text-navy-700 hover:bg-navy-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { items, loading, error, approveClaim, rejectClaim, deleteItem } = useItems()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const filteredItems = useMemo(() => {
    const text = query.trim().toLowerCase()
    return items.filter((item) => {
      const status = item.status ?? item.type
      if (statusFilter && status !== statusFilter) return false
      if (!text) return true
      return [
        item.title,
        item.location,
        item.category,
        item.contactName,
        item.contactRegNo,
        item.claim?.name,
        item.claim?.regNo,
      ].some((field) => (field ?? '').toLowerCase().includes(text))
    })
  }, [items, query, statusFilter])

  if (user?.role !== 'admin') {
    return (
      <section className="container-app py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl bg-white p-10 shadow-soft ring-1 ring-navy-100/60">
          <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-rose-500" />
          <h1 className="text-2xl font-extrabold text-navy-900">Admin Access Only</h1>
          <p className="mt-2 text-sm text-navy-600">
            This dashboard is restricted to SRKR LostLink staff and administrators.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-700"
          >
            Go to Home
          </Link>
        </div>
      </section>
    )
  }

  const runAction = async (itemId, fn) => {
    setActionError('')
    setBusyId(itemId)
    const result = await fn()
    setBusyId(null)
    if (!result.ok) setActionError(result.error)
  }

  const counts = {
    total: items.length,
    lost: items.filter((i) => (i.status ?? i.type) === 'lost').length,
    found: items.filter((i) => (i.status ?? i.type) === 'found').length,
    pending: items.filter((i) => (i.status ?? i.type) === 'pending').length,
    claimed: items.filter((i) => (i.status ?? i.type) === 'claimed').length,
  }

  return (
    <section className="container-app py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            <ShieldCheck className="h-8 w-8 text-lavender-600" />
            Admin Dashboard
          </h1>
          <p className="mt-2 text-navy-600">
            Moderate all SRKR campus reports, review pending claims, and manage items.
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total', value: counts.total, tone: 'text-navy-900' },
          { label: 'Lost', value: counts.lost, tone: 'text-rose-600' },
          { label: 'Found', value: counts.found, tone: 'text-emerald-600' },
          { label: 'Pending', value: counts.pending, tone: 'text-amber-600' },
          { label: 'Claimed', value: counts.claimed, tone: 'text-lavender-700' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white p-4 text-center shadow-soft ring-1 ring-navy-100/60"
          >
            <p className={`text-2xl font-extrabold ${stat.tone}`}>{stat.value}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-navy-500">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="mb-6 space-y-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-navy-100/60">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by item, location, reporter name, or reg no..."
        />
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.value
            return (
              <button
                key={tab.value || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-navy-200 bg-white text-navy-700 hover:border-lavender-400 hover:bg-lavender-50'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {(error || actionError) && (
        <div className="mb-6 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {actionError || `Could not load items: ${error}`}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center shadow-soft ring-1 ring-navy-100/60">
          <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-4 border-lavender-200 border-t-lavender-600" />
          <p className="text-sm font-medium text-navy-600">Loading all reports...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-14 text-center shadow-soft ring-1 ring-navy-100/60">
          <h2 className="text-lg font-bold text-navy-900">No matching reports</h2>
          <p className="mt-1 text-sm text-navy-600">
            Try clearing the search or picking a different status filter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <AdminRow
              key={item.id}
              item={item}
              busy={busyId === item.id}
              onApprove={(id) => runAction(id, () => approveClaim(id))}
              onReject={(id, type) => runAction(id, () => rejectClaim(id, type))}
              onDelete={(id) => runAction(id, () => deleteItem(id))}
            />
          ))}
        </div>
      )}
    </section>
  )
}
