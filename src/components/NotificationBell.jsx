import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  FilePlus2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useItems } from '../context/ItemsContext'

function getStorageKey(userId) {
  return `lostlink_seen_notifs_${userId}`
}

function readSeenIds(userId) {
  if (!userId) return []
  try {
    const raw = localStorage.getItem(getStorageKey(userId))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeSeenIds(userId, ids) {
  if (!userId) return
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(ids.slice(-100)))
  } catch {
    // Ignore storage errors
  }
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return ''
  const time = new Date(dateStr).getTime()
  if (Number.isNaN(time)) return dateStr
  const diffMins = Math.floor((Date.now() - time) / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}

export default function NotificationBell() {
  const { user } = useAuth()
  const {
    items,
    browserNotifsEnabled,
    toggleBrowserNotifs,
    soundEnabled,
    toggleSound,
  } = useItems()
  const [open, setOpen] = useState(false)
  const [seenIds, setSeenIds] = useState(() => readSeenIds(user?.id))
  const containerRef = useRef(null)

  useEffect(() => {
    setSeenIds(readSeenIds(user?.id))
  }, [user?.id])

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const notifications = useMemo(() => {
    if (!user) return []
    const list = []

    for (const item of items) {
      const status = item.status ?? item.type
      const isOwner = item.userId === user.id
      const isClaimant = item.claimedBy === user.id

      // 1. Incoming pending claim request on your own report
      if (isOwner && status === 'pending' && item.claim) {
        list.push({
          id: `pending-${item.id}-${item.claim.claimedAt ?? ''}`,
          to: `/item/${item.id}`,
          title: `Claim request for ${item.title}`,
          body: `${item.claim.name} submitted a request — tap to review.`,
          time: item.claim.claimedAt ?? item.createdAt,
          icon: Clock,
          iconClass: 'bg-amber-50 text-amber-600',
        })
      }

      // 2. Your claim was approved
      if (isClaimant && status === 'claimed') {
        list.push({
          id: `approved-${item.id}`,
          to: `/item/${item.id}`,
          title: `Claim approved: ${item.title}`,
          body: `Contact ${item.contactName} to arrange handover.`,
          time: item.claim?.claimedAt ?? item.createdAt,
          icon: CheckCircle2,
          iconClass: 'bg-emerald-50 text-emerald-600',
        })
      }

      // 3. Recent Lost / Found items reported by other students
      if (!isOwner && (status === 'lost' || status === 'found')) {
        const isLost = item.type === 'lost'
        list.push({
          id: `item-${item.id}`,
          to: `/item/${item.id}`,
          title: isLost ? `New Lost Item: ${item.title}` : `New Found Item: ${item.title}`,
          body: `${item.category} · ${item.location}`,
          time: item.createdAt ?? item.date,
          icon: isLost ? FilePlus2 : FileCheck2,
          iconClass: isLost ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600',
        })
      }
    }

    return list
      .sort((a, b) => new Date(b.time ?? 0) - new Date(a.time ?? 0))
      .slice(0, 12)
  }, [items, user])

  const unreadCount = notifications.filter((n) => !seenIds.includes(n.id)).length

  const markAllRead = () => {
    const merged = Array.from(new Set([...seenIds, ...notifications.map((n) => n.id)]))
    setSeenIds(merged)
    writeSeenIds(user?.id, merged)
  }

  const markOneRead = (id) => {
    if (seenIds.includes(id)) return
    const merged = [...seenIds, id]
    setSeenIds(merged)
    writeSeenIds(user?.id, merged)
  }

  const browserSupported = typeof window !== 'undefined' && 'Notification' in window

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        title="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-navy-200 bg-white text-navy-700 transition-colors hover:border-lavender-400 hover:bg-lavender-50 hover:text-lavender-700"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white shadow-lifted ring-1 ring-navy-100 sm:w-96">
          <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
            <h2 className="text-sm font-extrabold text-navy-900">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-700 hover:text-lavender-800"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="divide-y divide-navy-100 border-b border-navy-100 bg-navy-50/50">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-lavender-600" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-navy-400" />
                )}
                Notification sound
              </span>
              <button
                type="button"
                onClick={toggleSound}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                  soundEnabled
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-white text-navy-700 ring-1 ring-navy-200 hover:bg-lavender-50'
                }`}
              >
                {soundEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {browserSupported && (
              <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                  <BellRing className="h-3.5 w-3.5 text-lavender-600" />
                  Browser popup alerts
                </span>
                <button
                  type="button"
                  onClick={toggleBrowserNotifs}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                    browserNotifsEnabled
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-white text-navy-700 ring-1 ring-navy-200 hover:bg-lavender-50'
                  }`}
                >
                  {browserNotifsEnabled ? 'ON' : 'Enable'}
                </button>
              </div>
            )}
          </div>

          <div className="max-h-80 divide-y divide-navy-50 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-navy-500">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notif) => {
                const isUnread = !seenIds.includes(notif.id)
                const Icon = notif.icon
                return (
                  <Link
                    key={notif.id}
                    to={notif.to}
                    onClick={() => {
                      markOneRead(notif.id)
                      setOpen(false)
                    }}
                    className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-navy-50/70 ${
                      isUnread ? 'bg-lavender-50/40' : ''
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${notif.iconClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-navy-900">
                        {notif.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-navy-600">{notif.body}</p>
                      {notif.time && (
                        <p className="mt-1 text-[11px] font-medium text-navy-400">
                          {formatTimeAgo(notif.time)}
                        </p>
                      )}
                    </div>
                    {isUnread && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-lavender-600" />
                    )}
                  </Link>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
