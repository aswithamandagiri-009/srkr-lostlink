import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hash,
  Phone,
  User,
} from 'lucide-react'
import { useItems } from '../context/ItemsContext'
import { useAuth } from '../context/AuthContext'

export default function ClaimItem() {
  const { id } = useParams()
  const { getItemById, claimItem } = useItems()
  const { user } = useAuth()
  const item = getItemById(id)

  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    branch: user?.branch ?? '',
    regNo: user?.regNo ?? '',
    details: '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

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

  const isLost = item.type === 'lost'
  const contactHint = item.contactPhone || item.contactEmail
  const heading = isLost ? 'I Found This Item' : 'Claim Item'
  const submitLabel = isLost ? 'Submit Found Notice' : 'Submit Claim'
  const detailsLabel = isLost ? 'Where & When Found' : 'Identifying Details'
  const detailsPlaceholder = isLost
    ? 'Share where you found the item and how the owner can meet you to collect it.'
    : 'Describe unique markings, stickers, contents, or anything that proves the item is yours.'

  if (submitted) {
    return (
      <section className="container-app py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-soft ring-1 ring-navy-100/60">
          <Clock className="mx-auto mb-4 h-14 w-14 text-amber-500" />
          <h1 className="text-2xl font-extrabold text-navy-900">
            {isLost ? 'Found Notice Sent!' : 'Claim Request Sent!'}
          </h1>
          <p className="mt-3 text-navy-600">
            <strong>{item.title}</strong> is now <strong>Pending Review</strong>.{' '}
            <strong>{item.contactName}</strong>
            {contactHint ? ` (${contactHint})` : ''} will review your details and approve or reject the request.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={`/item/${item.id}`}
              className="rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-700"
            >
              View Item Details
            </Link>
            <Link
              to="/browse"
              className="rounded-full border border-navy-200 px-6 py-3 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
            >
              Back to Browse
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const currentStatus = item.status ?? item.type
  if (currentStatus === 'pending' || currentStatus === 'claimed') {
    const isPending = currentStatus === 'pending'
    return (
      <section className="container-app py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-soft ring-1 ring-navy-100/60">
          {isPending ? (
            <Clock className="mx-auto mb-4 h-12 w-12 text-amber-500" />
          ) : (
            <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-lavender-600" />
          )}
          <h1 className="text-2xl font-extrabold text-navy-900">
            {isPending ? 'Claim Pending Review' : 'Already Claimed'}
          </h1>
          <p className="mt-3 text-navy-600">
            {isPending ? (
              <>
                A claim request for <strong>{item.title}</strong> is already waiting for the reporter&apos;s approval.
              </>
            ) : (
              <>
                <strong>{item.title}</strong> has already been claimed
                {item.claim?.name ? ` by ${item.claim.name}` : ''}.
              </>
            )}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={`/item/${item.id}`}
              className="rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-700"
            >
              View Item Details
            </Link>
            <Link
              to="/browse"
              className="rounded-full border border-navy-200 px-6 py-3 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
            >
              Back to Browse
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Your name is required.'
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.'
    } else if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number.'
    }
    if (!form.branch.trim()) next.branch = 'Branch is required.'
    if (!form.regNo.trim()) next.regNo = 'Registration number is required.'
    if (!form.details.trim()) {
      next.details = isLost
        ? 'Please share where you found the item.'
        : 'Please describe identifying details to verify ownership.'
    }
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const result = await claimItem(item.id, {
      name: form.name.trim(),
      phone: form.phone.trim(),
      branch: form.branch.trim(),
      regNo: form.regNo.trim().toUpperCase(),
      details: form.details.trim(),
      claimedAt: new Date().toISOString(),
    })
    setSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.error)
      return
    }
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-navy-900 outline-none transition-colors placeholder:text-navy-400 focus:ring-2 ${
      hasError
        ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
        : 'border-navy-200 focus:border-lavender-400 focus:ring-lavender-100'
    }`

  const ErrorText = ({ children }) =>
    children ? <p className="mt-1.5 text-xs font-medium text-rose-600">{children}</p> : null

  return (
    <section className="container-app py-10">
      <div className="mx-auto max-w-xl">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy-100/60 sm:p-10"
        >
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
              {heading}
            </h1>
            <p className="mt-2 text-sm text-navy-600">
              Item: <strong className="text-navy-900">{item.title}</strong>
            </p>
          </div>

          {submitError && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
              {submitError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="claimName" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Your Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="claimName"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Your full name"
                  className={`${inputClass(errors.name)} pl-11`}
                />
              </div>
              <ErrorText>{errors.name}</ErrorText>
            </div>

            <div>
              <label htmlFor="claimPhone" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="claimPhone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={`${inputClass(errors.phone)} pl-11`}
                />
              </div>
              <ErrorText>{errors.phone}</ErrorText>
            </div>

            <div>
              <label htmlFor="claimBranch" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Branch
              </label>
              <div className="relative">
                <GraduationCap className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="claimBranch"
                  type="text"
                  value={form.branch}
                  onChange={(e) => setField('branch', e.target.value)}
                  placeholder="e.g. CSE, ECE"
                  className={`${inputClass(errors.branch)} pl-11`}
                />
              </div>
              <ErrorText>{errors.branch}</ErrorText>
            </div>

            <div>
              <label htmlFor="claimRegNo" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Registration No.
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="claimRegNo"
                  type="text"
                  value={form.regNo}
                  onChange={(e) => setField('regNo', e.target.value)}
                  placeholder="e.g. 22CS001"
                  className={`${inputClass(errors.regNo)} pl-11 uppercase placeholder:normal-case`}
                />
              </div>
              <ErrorText>{errors.regNo}</ErrorText>
            </div>
          </div>

          <div>
            <label htmlFor="claimDetails" className="mb-1.5 block text-sm font-semibold text-navy-800">
              {detailsLabel}
            </label>
            <textarea
              id="claimDetails"
              rows={4}
              value={form.details}
              onChange={(e) => setField('details', e.target.value)}
              placeholder={detailsPlaceholder}
              className={`${inputClass(errors.details)} resize-y`}
            />
            <ErrorText>{errors.details}</ErrorText>
          </div>

          <div className="flex flex-col gap-3 border-t border-navy-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to={`/item/${item.id}`}
              className="rounded-full border border-navy-200 px-8 py-3 text-center text-sm font-bold text-navy-800 transition-colors hover:bg-navy-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-lavender-600 px-8 py-3 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
