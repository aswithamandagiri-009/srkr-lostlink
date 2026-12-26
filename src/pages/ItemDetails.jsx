import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hash,
  ImageOff,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react'
import { useItems } from '../context/ItemsContext'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import ItemCard from '../components/ItemCard'
import { findMatches } from '../utils/matchItems'

export default function ItemDetails() {
  const { id } = useParams()
  const { items, getItemById, approveClaim, rejectClaim } = useItems()
  const { user } = useAuth()
  const item = getItemById(id)
  const [imgError, setImgError] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [reviewError, setReviewError] = useState('')

  const matches = useMemo(() => findMatches(item, items, 3), [item, items])

  useEffect(() => {
    setImgError(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  if (!item) {
    return (
      <section className="container-app py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl bg-white p-10 shadow-soft ring-1 ring-navy-100/60">
          <h1 className="text-2xl font-extrabold text-navy-900">Item not found</h1>
          <p className="mt-3 text-sm text-navy-600">
            This report may have been removed or the link is invalid.
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Browse
          </Link>
        </div>
      </section>
    )
  }

  const currentStatus = item.status ?? item.type
  const isLost = item.type === 'lost'
  const isOwner = Boolean(user?.id && item.userId === user.id)
  const isClaimant = Boolean(user?.id && item.claimedBy === user.id)
  const showImage = Boolean(item.imageUrl) && !imgError
  const actionLabel = isLost ? 'I Found This' : 'Claim This Item'

  const handleApprove = async () => {
    setReviewError('')
    setReviewing(true)
    const result = await approveClaim(item.id)
    setReviewing(false)
    if (!result.ok) setReviewError(result.error)
  }

  const handleReject = async () => {
    setReviewError('')
    setReviewing(true)
    const result = await rejectClaim(item.id, item.type)
    setReviewing(false)
    if (!result.ok) setReviewError(result.error)
  }

  return (
    <section className="container-app py-10">
      <div className="grid gap-8 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy-100/60 lg:grid-cols-2 lg:p-8">
        <div className="relative overflow-hidden rounded-xl bg-navy-50">
          {showImage ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              onError={() => setImgError(true)}
              className="h-80 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-80 flex-col items-center justify-center gap-2 text-navy-400 lg:h-full lg:min-h-[360px]">
              <ImageOff className="h-10 w-10" />
              <span className="text-sm font-medium">No photo provided</span>
            </div>
          )}
          <div className="absolute left-3 top-3">
            <StatusBadge type={currentStatus} />
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
              {item.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-navy-600 sm:text-base">
              {item.description}
            </p>
          </div>

          <div className="grid gap-3 rounded-xl bg-navy-50/60 p-5 text-sm text-navy-700 ring-1 ring-navy-100/60">
            <div className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 shrink-0 text-lavender-600" />
              <span>
                Category: <strong className="text-navy-900">{item.category}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-lavender-600" />
              <span>
                Location: <strong className="text-navy-900">{item.location}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <CalendarDays className="h-4 w-4 shrink-0 text-lavender-600" />
              <span>
                {isLost ? 'Date Lost' : 'Date Found'}:{' '}
                <strong className="text-navy-900">{item.date}</strong>
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 rounded-xl border border-navy-100 p-5 text-sm text-navy-700">
            <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-navy-500">
              Reported By
            </h2>
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 shrink-0 text-lavender-600" />
              <span className="font-semibold text-navy-900">{item.contactName}</span>
            </div>
            {(item.contactBranch || item.contactRegNo) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {item.contactBranch && (
                  <span className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-lavender-600" />
                    {item.contactBranch}
                  </span>
                )}
                {item.contactRegNo && (
                  <span className="flex items-center gap-2">
                    <Hash className="h-4 w-4 shrink-0 text-lavender-600" />
                    {item.contactRegNo}
                  </span>
                )}
              </div>
            )}
            {item.contactPhone && (
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-lavender-600" />
                <span>{item.contactPhone}</span>
              </div>
            )}
            {item.contactEmail && (
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-lavender-600" />
                <span>{item.contactEmail}</span>
              </div>
            )}
          </div>

          {currentStatus === 'claimed' ? (
            <div className="mt-auto rounded-xl bg-lavender-50 p-5 text-sm text-lavender-900 ring-1 ring-lavender-200">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4 text-lavender-700" />
                <span>This item has been claimed</span>
              </div>
              {item.claim?.name && (
                <p className="mt-1 text-lavender-800">
                  By <strong>{item.claim.name}</strong>
                  {item.claim.branch ? ` (${item.claim.branch}` : ''}
                  {item.claim.branch && item.claim.regNo ? ` • ${item.claim.regNo})` : item.claim.branch ? ')' : ''}
                  .
                </p>
              )}
            </div>
          ) : currentStatus === 'pending' ? (
            isOwner ? (
              <div className="mt-auto space-y-3 rounded-xl bg-amber-50 p-5 text-sm text-amber-950 ring-1 ring-amber-200">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span>Pending Claim Request — Please Review</span>
                </div>
                {item.claim && (
                  <div className="space-y-1 text-amber-900">
                    <p>
                      <strong>{item.claim.name}</strong>
                      {item.claim.branch ? ` · ${item.claim.branch}` : ''}
                      {item.claim.regNo ? ` · ${item.claim.regNo}` : ''}
                      {item.claim.phone ? ` · ${item.claim.phone}` : ''}
                    </p>
                    <p className="rounded-lg bg-white/80 p-3 text-xs leading-relaxed text-navy-700 ring-1 ring-amber-200/70">
                      {item.claim.details}
                    </p>
                  </div>
                )}
                {reviewError && (
                  <p className="text-xs font-semibold text-rose-700">{reviewError}</p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={reviewing}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {reviewing ? 'Saving...' : 'Approve Claim'}
                  </button>
                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={reviewing}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white px-5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-auto rounded-xl bg-amber-50 p-5 text-sm text-amber-900 ring-1 ring-amber-200">
                <div className="flex items-center gap-2 font-bold">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span>
                    {isClaimant
                      ? 'Your claim is pending review'
                      : 'Claim request pending review'}
                  </span>
                </div>
                <p className="mt-1 text-amber-800">
                  {isClaimant
                    ? 'The reporter will verify your details and approve or reject your request.'
                    : 'Someone has already submitted a request for this item.'}
                </p>
              </div>
            )
          ) : isOwner ? (
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-50 p-4 text-sm text-navy-700 ring-1 ring-navy-100">
              <span className="font-semibold">You reported this item.</span>
              <Link
                to="/my-reports"
                className="rounded-full bg-navy-900 px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-navy-700"
              >
                Manage in My Reports
              </Link>
            </div>
          ) : (
            <Link
              to={`/item/${item.id}/claim`}
              className="mt-auto inline-flex w-full items-center justify-center rounded-full bg-lavender-600 px-8 py-3.5 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 sm:w-fit"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      </div>

      {matches.length > 0 && (
        <div className="mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-navy-900">
                <Sparkles className="h-5 w-5 text-lavender-600" />
                Possible {isLost ? 'Found' : 'Lost'} Matches
              </h2>
              <p className="mt-1 text-sm text-navy-600">
                Suggested automatically based on category, location, keywords, and date.
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ item: matchItem, score, reasons }) => (
              <div key={matchItem.id} className="flex flex-col gap-2">
                <ItemCard item={matchItem} />
                <div className="flex flex-wrap items-center gap-1.5 px-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-lavender-100 px-2.5 py-0.5 text-xs font-bold text-lavender-800">
                    <Sparkles className="h-3 w-3" />
                    {score}% match
                  </span>
                  {reasons.map((reason) => (
                    <span
                      key={reason}
                      className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-600"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
