import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Home } from 'lucide-react'

// Reusable navigation bar shown on every page except Home.
// "Back" returns to the previous page in your app history (or Home if opened directly),
// and "Home" jumps straight to the Home page from anywhere.
export default function PageBackBar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (pathname === '/') return null

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="border-b border-navy-100/70 bg-white/60 backdrop-blur-sm">
      <div className="container-app flex items-center justify-between gap-3 py-2.5">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 rounded-full border border-navy-200/80 bg-white px-4 py-1.5 text-sm font-semibold text-navy-800 shadow-sm transition-all hover:border-lavender-400 hover:bg-lavender-50 hover:text-lavender-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-navy-100/70 hover:text-navy-900"
        >
          <Home className="h-4 w-4 text-lavender-600" />
          Home
        </Link>
      </div>
    </div>
  )
}
