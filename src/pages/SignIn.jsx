import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Lock,
  LogIn,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LostLinkLogo from '../components/LostLinkLogo'

export default function SignIn() {
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const [regNo, setRegNo] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!regNo.trim()) {
      next.regNo = 'Registration number is required.'
    }
    if (!password) {
      next.password = 'Password is required.'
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
    const result = await signIn({ regNo, password })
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

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-lifted ring-1 ring-white/15 lg:grid-cols-2">
        {/* Left SRKR Showcase Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex">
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
              Reuniting lost belongings with their rightful owners across the SRKR campus community.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10">
          <div className="mb-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-4 lg:hidden">
              <LostLinkLogo className="h-14 w-14 rounded-2xl shadow-soft" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
              Welcome back
            </h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-navy-600">
              <GraduationCap className="h-4 w-4 text-lavender-600" />
              Sign in with your SRKR registration number.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {authError && (
              <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
                {authError}
              </div>
            )}

            <div>
              <label htmlFor="signin-regno" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Registration Number
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="signin-regno"
                  type="text"
                  value={regNo}
                  onChange={(e) => {
                    setRegNo(e.target.value)
                    setErrors((prev) => ({ ...prev, regNo: undefined }))
                    setAuthError('')
                  }}
                  placeholder="e.g. 22CS001"
                  className={`${inputClass(errors.regNo)} pl-11 pr-4 uppercase placeholder:normal-case`}
                />
              </div>
              {errors.regNo && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.regNo}</p>
              )}
            </div>

            <div>
              <label htmlFor="signin-password" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setErrors((prev) => ({ ...prev, password: undefined }))
                    setAuthError('')
                  }}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-lavender-600 px-6 py-3.5 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-lavender-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>

            <p className="text-center text-sm text-navy-600">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-bold text-lavender-700 transition-colors hover:text-lavender-800 hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </form>

          <p className="mt-6 text-center text-xs text-navy-400 lg:text-left">
            SRKR Engineering College · Bhimavaram
          </p>
        </div>
      </div>
    </div>
  )
}
