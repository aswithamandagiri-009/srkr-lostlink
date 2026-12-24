import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Lock,
  Phone,
  User,
  UserPlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LostLinkLogo from '../components/LostLinkLogo'

export default function SignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    branch: '',
    phone: '',
    regNo: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setAuthError('')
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
    if (!form.regNo.trim()) {
      next.regNo = 'Registration number is required.'
    }
    if (!form.password) {
      next.password = 'Password is required.'
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    const result = await signUp({
      name: form.name,
      branch: form.branch,
      phone: form.phone,
      regNo: form.regNo,
      password: form.password,
    })
    setSubmitting(false)
    if (!result.ok) {
      setAuthError(result.error)
      return
    }
    navigate('/', { replace: true })
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white py-3 text-sm text-navy-900 outline-none transition-colors placeholder:text-navy-400 focus:ring-2 ${
      hasError
        ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
        : 'border-navy-200 focus:border-lavender-400 focus:ring-lavender-100'
    }`

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 px-4 py-10">
      <img
        src="/images/srkr-campus.jpg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-sm"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-950/85 to-navy-900/90"
      />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-lifted ring-1 ring-white/15 lg:grid-cols-5">
        {/* Left SRKR Showcase Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:col-span-2 lg:flex">
          <img
            src="/images/srkr-monument.jpg"
            alt="SRKR Engineering College campus landmark"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/60 to-navy-950/75"
          />

          <div className="relative flex items-center gap-3">
            <LostLinkLogo className="h-12 w-12 shrink-0 rounded-xl shadow-soft ring-1 ring-white/20" />
            <div className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-white">
                Lost<span className="text-lavender-300">Link</span>
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-lavender-200">
                SRKR Campus Portal
              </span>
            </div>
          </div>

          <div className="relative">
            <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-white">
              S.R.K.R. Engineering College
            </h2>
            <p className="mt-2 text-sm text-navy-100">
              Chinaamiram, Bhimavaram · Estd. 1980
            </p>
            <p className="mt-4 text-sm leading-relaxed text-navy-200">
              Create your student account once and help keep our campus connected.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-3">
          <div className="mb-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-4 lg:hidden">
              <LostLinkLogo className="h-14 w-14 rounded-2xl shadow-soft" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-navy-600">
              Join the SRKR campus lost &amp; found community.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {authError && (
              <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
                {authError}
              </div>
            )}

            <div>
              <label htmlFor="signup-name" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="signup-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Your full name"
                  className={`${inputClass(errors.name)} pl-11 pr-4`}
                />
              </div>
              {errors.name && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.name}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-branch" className="mb-1.5 block text-sm font-semibold text-navy-800">
                  Branch
                </label>
                <div className="relative">
                  <GraduationCap className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="signup-branch"
                    type="text"
                    value={form.branch}
                    onChange={(e) => setField('branch', e.target.value)}
                    placeholder="e.g. CSE, ECE"
                    className={`${inputClass(errors.branch)} pl-11 pr-4`}
                  />
                </div>
                {errors.branch && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.branch}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-regno" className="mb-1.5 block text-sm font-semibold text-navy-800">
                  Registration No.
                </label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="signup-regno"
                    type="text"
                    value={form.regNo}
                    onChange={(e) => setField('regNo', e.target.value)}
                    placeholder="e.g. 22CS001"
                    className={`${inputClass(errors.regNo)} pl-11 pr-4 uppercase placeholder:normal-case`}
                  />
                </div>
                {errors.regNo && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.regNo}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="signup-phone" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="signup-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={`${inputClass(errors.phone)} pl-11 pr-4`}
                />
              </div>
              {errors.phone && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.phone}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-password" className="mb-1.5 block text-sm font-semibold text-navy-800">
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    placeholder="Min 6 chars"
                    className={`${inputClass(errors.password)} pl-11 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-navy-400 transition-colors hover:bg-navy-50 hover:text-navy-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-confirm"
                  className="mb-1.5 block text-sm font-semibold text-navy-800"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    id="signup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => setField('confirmPassword', e.target.value)}
                    placeholder="Re-enter"
                    className={`${inputClass(errors.confirmPassword)} pl-11 pr-4`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-lavender-600 px-6 py-3.5 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-sm text-navy-600">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-bold text-lavender-700 transition-colors hover:text-lavender-800 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
