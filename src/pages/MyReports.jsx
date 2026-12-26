import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FilePlus2,
  ImageOff,
  MapPin,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useItems } from '../context/ItemsContext'
import StatusBadge from '../components/StatusBadge'

function ReportRow({ item, onDelete, onApprove, onReject, busy }) {
  const [imgError, setImgError] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const showImage = Boolean(item.imageUrl) && !imgError
  const currentStatus = item.status ?? item.type

  const handleConfirmDelete = async () => {
    await onDelete(item.id)
    setConfirming(false)
  }

  return (
    <div className="space-y-4 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-navy-100/60 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-navy-50 sm:h-28 sm:w-36">
          {showImage ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-navy-400">
              <ImageOff className="h-6 w-6" />
              <span className="text-[11px] font-medium">No photo</span>
            </div>
          )}
          <div className="absolute left-2 top-2">
            <StatusBadge type={currentStatus} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-bold text-navy-900">{item.title}</h2>
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-600">
              {item.category}
            </span>
          </div>

          <p className="line-clamp-2 text-sm text-navy-600">{item.description}</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-navy-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-lavender-600" />
              {item.location}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-lavender-600" />
              {item.date}
            </span>
          </div>

          {currentStatus === 'claimed' && item.claim?.name && (
            <div className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg bg-lavender-50 px-3 py-1.5 text-xs font-semibold text-lavender-800 ring-1 ring-lavender-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-lavender-700" />
              Claimed by {item.claim.name}
              {item.claim.phone ? ` · ${item.claim.phone}` : ''}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <Link
            to={`/item/${item.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-4 py-2 text-xs font-bold text-navy-800 transition-colors hover:border-lavender-400 hover:bg-lavender-50"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </Link>

          {confirming ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busy}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                {busy ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-full border border-navy-200 px-3 py-2 text-xs font-semibold text-navy-700 hover:bg-navy-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Pending Claim Approval Box */}
      {currentStatus === 'pending' && item.claim && (
        <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1 text-sm text-amber-950">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <Clock className="h-4 w-4 text-amber-600" />
              <span>Pending request from {item.claim.name}</span>
            </div>
            <p className="text-xs text-amber-800">
              {[item.claim.branch, item.claim.regNo, item.claim.phone]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <p className="text-xs leading-relaxed text-navy-700">{item.claim.details}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onApprove(item.id)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => onReject(item.id, item.type)}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MyReports() {
  const { user } = useAuth()
  const { items, loading, error, deleteItem, approveClaim, rejectClaim } = useItems()
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const myItems = useMemo(
    () => items.filter((item) => item.userId === user?.id),
    [items, user?.id],
  )

  const lostCount = myItems.filter((i) => (i.status ?? i.type) === 'lost').length
  const foundCount = myItems.filter((i) => (i.status ?? i.type) === 'found').length
  const pendingCount = myItems.filter((i) => (i.status ?? i.type) === 'pending').length
  const claimedCount = myItems.filter((i) => (i.status ?? i.type) === 'claimed').length

  const runAction = async (itemId, fn) => {
    setActionError('')
    setBusyId(itemId)
    const result = await fn()
    setBusyId(null)
    if (!result.ok) {
      setActionError(result.error)
    }
  }

  return (
    <section className="container-app py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            My Reports
          </h1>
          <p className="mt-2 text-navy-600">
            Manage your reported items and approve or reject incoming claim requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Report Lost
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-lavender-700"
          >
            <FileCheck2 className="h-4 w-4" />
            Report Found
          </Link>
        </div>
      </div>

      {/* Compact Summary Strip */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total', value: myItems.length, tone: 'text-navy-900' },
          { label: 'Lost', value: lostCount, tone: 'text-rose-600' },
          { label: 'Found', value: foundCount, tone: 'text-emerald-600' },
          { label: 'Pending', value: pendingCount, tone: 'text-amber-600' },
          { label: 'Claimed', value: claimedCount, tone: 'text-lavender-700' },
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

      {(error || actionError) && (
        <div className="mb-6 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {actionError || `Could not load reports: ${error}`}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-16 text-center shadow-soft ring-1 ring-navy-100/60">
          <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-4 border-lavender-200 border-t-lavender-600" />
          <p className="text-sm font-medium text-navy-600">Loading your reports...</p>
        </div>
      ) : myItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-14 text-center shadow-soft ring-1 ring-navy-100/60">
          <h2 className="text-lg font-bold text-navy-900">
            You haven&apos;t reported any items yet
          </h2>
          <p className="mt-2 text-sm text-navy-600">
            Items you post as Lost or Found will appear here so you can track or remove them.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myItems.map((item) => (
            <ReportRow
              key={item.id}
              item={item}
              busy={busyId === item.id}
              onDelete={(id) => runAction(id, () => deleteItem(id))}
              onApprove={(id) => runAction(id, () => approveClaim(id))}
              onReject={(id, type) => runAction(id, () => rejectClaim(id, type))}
            />
          ))}
        </div>
      )}
    </section>
  )
}
