import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LostLinkLogo from './LostLinkLogo'
import NotificationBell from './NotificationBell'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/browse', label: 'Browse Items' },
  { to: '/report-lost', label: 'Report Lost' },
  { to: '/report-found', label: 'Report Found' },
  { to: '/my-reports', label: 'My Reports' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    setOpen(false)
    await signOut()
    navigate('/signin', { replace: true })
  }

  const firstName = user?.name?.split(' ')[0] ?? ''

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-navy-900 text-white'
        : 'text-navy-700 hover:bg-navy-50 hover:text-navy-900'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-navy-100/70 bg-white/85 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <LostLinkLogo className="h-10 w-10 shrink-0 rounded-xl shadow-sm" />
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-navy-900">
              Lost<span className="text-lavender-600">Link</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-navy-500">
              SRKR Engineering College
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-lavender-600 text-white'
                    : 'text-lavender-700 hover:bg-lavender-50'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user && <NotificationBell />}

          <div className="hidden items-center gap-2 md:flex">
            {user && (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  title="Edit profile"
                  className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-navy-50 hover:text-lavender-700 lg:inline-flex"
                >
                  <User className="h-4 w-4 text-lavender-600" />
                  {firstName}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-navy-200 px-3 py-2 text-sm font-semibold text-navy-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden lg:inline">Sign Out</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-navy-800 transition-colors hover:bg-navy-50 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-navy-100 bg-white px-4 pb-4 pt-2 md:hidden">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-navy-900 text-white' : 'text-navy-800 hover:bg-navy-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `mt-1 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-lavender-600 text-white' : 'text-lavender-700 hover:bg-lavender-50'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </NavLink>
          )}
          {user && (
            <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-3">
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="min-w-0 pr-3"
              >
                <p className="truncate text-sm font-bold text-navy-900">{user.name}</p>
                <p className="truncate text-xs text-navy-500">
                  {user.branch} • {user.regNo} · Tap to edit
                </p>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
