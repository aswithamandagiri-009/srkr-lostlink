import { Link } from 'react-router-dom'
import { AtSign, Send, Globe, Mail } from 'lucide-react'
import LostLinkLogo from './LostLinkLogo'

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy-950 text-navy-100">
      <div className="container-app grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <LostLinkLogo className="h-10 w-10 shrink-0 rounded-xl ring-1 ring-white/15" />
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-white">
                Lost<span className="text-lavender-300">Link</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-navy-300">
                SRKR Engineering College
              </span>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-navy-200">
            Official campus lost &amp; found portal for S.R.K.R. Engineering College,
            Chinaamiram, Bhimavaram.
          </p>
          <div className="flex gap-3 pt-1">
            {[AtSign, Send, Globe, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-navy-200 transition-colors hover:bg-lavender-600 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/" className="transition-colors hover:text-lavender-300">Home</Link></li>
            <li><Link to="/browse" className="transition-colors hover:text-lavender-300">Browse Items</Link></li>
            <li><Link to="/browse?type=lost" className="transition-colors hover:text-lavender-300">Lost Items</Link></li>
            <li><Link to="/browse?type=found" className="transition-colors hover:text-lavender-300">Found Items</Link></li>
            <li><Link to="/browse?type=claimed" className="transition-colors hover:text-lavender-300">Claimed Items</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Report</h3>
          <ul className="space-y-3 text-sm">
            <li><Link to="/report-lost" className="transition-colors hover:text-lavender-300">Report a Lost Item</Link></li>
            <li><Link to="/report-found" className="transition-colors hover:text-lavender-300">Report a Found Item</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">How It Works</h3>
          <ul className="space-y-3 text-sm text-navy-200">
            <li>1. Report your item</li>
            <li>2. Browse or get matched</li>
            <li>3. Claim and verify</li>
            <li>4. Reunited</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <p className="container-app text-center text-xs text-navy-300">
          © {new Date().getFullYear()} LostLink · SRKR Engineering College, Bhimavaram.
          Built for the campus community.
        </p>
      </div>
    </footer>
  )
}
