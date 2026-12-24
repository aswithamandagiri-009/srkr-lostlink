import { Link } from 'react-router-dom'
import {
  SearchX,
  Megaphone,
  Handshake,
  ArrowRight,
  FilePlus2,
  FileCheck2,
  Package,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { useItems } from '../context/ItemsContext'
import { useAuth } from '../context/AuthContext'
import ItemCard from '../components/ItemCard'
import LostLinkLogo from '../components/LostLinkLogo'

const steps = [
  {
    icon: Megaphone,
    title: 'Report It',
    description:
      'Lost something on campus, or found a stray item? Post the details — what it is, where, and when.',
  },
  {
    icon: SearchX,
    title: 'Browse & Match',
    description:
      'Search reports by category, location, or date. Lost reports sit right next to found reports, so matches are easy to spot.',
  },
  {
    icon: Handshake,
    title: 'Claim & Reunite',
    description:
      'Found your item? Send a claim, verify it with the finder, and get your belongings back.',
  },
]

export default function Home() {
  const { items } = useItems()
  const { user } = useAuth()

  const recentItems = [...items]
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    .slice(0, 4)

  const lostCount = items.filter((item) => (item.status ?? item.type) === 'lost').length
  const foundCount = items.filter((item) => (item.status ?? item.type) === 'found').length
  const claimedCount = items.filter((item) => (item.status ?? item.type) === 'claimed').length

  const stats = [
    {
      label: 'Total Reports',
      value: items.length,
      to: '/browse',
      icon: Package,
      iconClass: 'bg-navy-50 text-navy-700',
    },
    {
      label: 'Lost Items',
      value: lostCount,
      to: '/browse?type=lost',
      icon: AlertCircle,
      iconClass: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Found Items',
      value: foundCount,
      to: '/browse?type=found',
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Claimed',
      value: claimedCount,
      to: '/browse?type=claimed',
      icon: Sparkles,
      iconClass: 'bg-lavender-50 text-lavender-700',
    },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-24 pt-16 md:pb-32 md:pt-20">
        <img
          src="/images/srkr-gate.jpg"
          alt="SRKR Engineering College main gate"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-35"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/75 to-navy-950/95"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-lavender-500/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-navy-500/30 blur-3xl"
        />
        <div className="container-app relative flex flex-col items-center text-center">
          <div className="mb-5">
            <LostLinkLogo className="h-16 w-16 rounded-2xl shadow-lifted ring-1 ring-white/20" />
          </div>
          {user ? (
            <div className="mb-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-2 text-xs font-semibold tracking-wide text-white ring-1 ring-white/20 backdrop-blur sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Welcome, {user.name}</span>
              <span className="text-lavender-300">•</span>
              <span className="text-lavender-200">{user.branch}</span>
            </div>
          ) : (
            <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-lavender-200 ring-1 ring-white/15">
              <span className="h-1.5 w-1.5 rounded-full bg-lavender-300" />
              SRKR Lost &amp; Found
            </span>
          )}
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Lost Something?
            <span className="block text-lavender-300">Let&apos;s Find It.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-100 sm:text-lg">
            Official campus lost &amp; found portal for{' '}
            <strong className="font-semibold text-white">
              S.R.K.R. Engineering College, Bhimavaram
            </strong>
            . Report an item in seconds, browse what has been found, and claim what&apos;s yours.
          </p>
          <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              to="/report-lost"
              className="group flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-navy-900 shadow-lifted transition-all duration-300 hover:-translate-y-0.5 hover:bg-lavender-100"
            >
              <FilePlus2 className="h-4 w-4" />
              Report Lost Item
            </Link>
            <Link
              to="/report-found"
              className="flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-8 py-3.5 text-sm font-bold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15"
            >
              <FileCheck2 className="h-4 w-4" />
              Report Found Item
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Strip */}
      <section className="container-app relative z-10 -mt-12">
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 shadow-lifted ring-1 ring-navy-100/70 sm:grid-cols-4 sm:gap-4 sm:p-5">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              to={stat.to}
              className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-navy-50/70"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
              >
                <stat.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-2xl font-extrabold leading-none text-navy-900">
                  {stat.value}
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-navy-500 group-hover:text-navy-700">
                  {stat.label}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container-app py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-navy-600">
            Three simple steps between a lost item and a happy owner.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-2xl bg-white p-8 shadow-soft ring-1 ring-navy-100/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lifted"
            >
              <span className="absolute right-6 top-6 text-5xl font-extrabold text-navy-50">
                {index + 1}
              </span>
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-lavender-50 ring-1 ring-lavender-100">
                <step.icon className="h-6 w-6 text-lavender-700" />
              </span>
              <h3 className="mb-2 text-lg font-bold text-navy-900">{step.title}</h3>
              <p className="text-sm leading-relaxed text-navy-600">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Reported */}
      <section className="container-app pb-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Recently Reported
            </h2>
            <p className="mt-3 text-navy-600">
              The latest items reported by the campus community.
            </p>
          </div>
          <Link
            to="/browse"
            className="group flex items-center gap-2 rounded-full border border-navy-200 px-5 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:border-lavender-400 hover:bg-lavender-50"
          >
            View all items
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
        {recentItems.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-soft ring-1 ring-navy-100/60">
            <h3 className="text-lg font-bold text-navy-900">No items reported yet</h3>
            <p className="mt-2 text-sm text-navy-600">
              Be the first to report a lost or found item on campus.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/report-lost"
                className="rounded-full bg-navy-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-navy-700"
              >
                Report Lost Item
              </Link>
              <Link
                to="/report-found"
                className="rounded-full border border-navy-200 px-6 py-2.5 text-sm font-bold text-navy-800 hover:bg-navy-50"
              >
                Report Found Item
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
