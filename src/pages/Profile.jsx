import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  Hash,
  Phone,
  Save,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, updateProfile } = useAuth()

  const [form, setForm] = useState({
    name: user?.name ?? '',
    branch: user?.branch ?? '',
    phone: user?.phone ?? '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!user) return
    setForm({
      name: user.name ?? '',
      branch: user.branch ?? '',
      phone: user.phone ?? '',
    })
  }, [user])

  const initials = (user?.name ?? 'S')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError('')
    setSaved(false)
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Full name is required.'
    if (!form.branch.trim()) next.branch = 'Branch is required.'
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.'
    } else if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number.'
    }
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSaved(false)

    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const result = await updateProfile({
      name: form.name,
      branch: form.branch,
      phone: form.phone,
    })
    setSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.error)
      return
    }
    setSaved(true)
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-navy-900 outline-none transition-colors placeholder:text-navy-400 focus:ring-2 ${
      hasError
        ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
        : 'border-navy-200 focus:border-lavender-400 focus:ring-lavender-100'
    }`

  return (
    <section className="container-app py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Profile Header Card */}
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-navy-950 p-6 text-center text-white shadow-soft sm:flex-row sm:p-8 sm:text-left">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-400 to-lavender-700 text-xl font-extrabold text-white shadow-lifted ring-2 ring-white/20">
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold tracking-tight">
              {user?.name}
            </h1>
            <p className="mt-1 text-sm text-lavender-200">
              {user?.branch} · {user?.regNo}
            </p>
          </div>
        </div>

        {/* Edit Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-navy-100/60 sm:p-8"
        >
          <div>
            <h2 className="text-xl font-extrabold text-navy-900">Edit Profile</h2>
            <p className="mt-1 text-sm text-navy-600">
              Updates will automatically apply to your greeting and future reports.
            </p>
          </div>

          {submitError && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
              {submitError}
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Profile updated successfully!
            </div>
          )}

          <div>
            <label htmlFor="profile-regno" className="mb-1.5 block text-sm font-semibold text-navy-800">
              Registration Number
            </label>
            <div className="relative">
              <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                id="profile-regno"
                type="text"
                value={user?.regNo ?? ''}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-navy-100 bg-navy-50/70 py-3 pl-11 pr-4 text-sm font-semibold uppercase text-navy-500"
              />
            </div>
            <p className="mt-1.5 text-xs text-navy-500">
              Your registration number is linked to your login and cannot be changed.
            </p>
          </div>

          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold text-navy-800">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Your full name"
                className={inputClass(errors.name)}
              />
            </div>
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.name}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-branch" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Branch
              </label>
              <div className="relative">
                <GraduationCap className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="profile-branch"
                  type="text"
                  value={form.branch}
                  onChange={(e) => setField('branch', e.target.value)}
                  placeholder="e.g. CSE, ECE"
                  className={inputClass(errors.branch)}
                />
              </div>
              {errors.branch && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.branch}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputClass(errors.phone)}
                />
              </div>
              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.phone}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-navy-100 pt-5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-lavender-600 px-8 py-3 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Shortcut to My Reports */}
        <Link
          to="/my-reports"
          className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-navy-100/60 transition-all hover:-translate-y-0.5 hover:shadow-lifted"
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender-50 text-lavender-700">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-navy-900">View My Reports</p>
              <p className="text-xs text-navy-500">
                Track or delete the items you have posted.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-navy-400 transition-transform group-hover:translate-x-1 group-hover:text-lavender-700" />
        </Link>
      </div>
    </section>
  )
}
