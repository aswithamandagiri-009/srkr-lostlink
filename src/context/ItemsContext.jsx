import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import {
  playNotificationSound,
  unlockNotificationSound,
} from '../utils/playNotificationSound'

// ItemsContext reads and writes real LostLink data in Supabase (`items` table
// and `item-images` storage bucket), and listens to Supabase Realtime for live
// Lost / Found item and claim notifications.

const ItemsContext = createContext(null)
const BROWSER_NOTIF_KEY = 'lostlink_browser_notifs'
const SOUND_NOTIF_KEY = 'lostlink_sound_notifs'

function fromDbRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    status: row.status,
    title: row.title,
    category: row.category,
    description: row.description,
    location: row.location,
    date: row.date,
    imageUrl: row.image_url,
    contactName: row.contact_name,
    contactBranch: row.contact_branch,
    contactRegNo: row.contact_reg_no,
    contactPhone: row.contact_phone,
    claim: row.claim,
    claimedBy: row.claimed_by,
    createdAt: row.created_at,
  }
}

function readBrowserNotifPref() {
  if (typeof window === 'undefined' || !('Notification' in window)) return false
  try {
    return (
      Notification.permission === 'granted' &&
      localStorage.getItem(BROWSER_NOTIF_KEY) === 'true'
    )
  } catch {
    return false
  }
}

function readSoundNotifPref() {
  if (typeof window === 'undefined') return true
  try {
    const raw = localStorage.getItem(SOUND_NOTIF_KEY)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export function ItemsProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [browserNotifsEnabled, setBrowserNotifsEnabled] = useState(readBrowserNotifPref)
  const [soundEnabled, setSoundEnabled] = useState(readSoundNotifPref)
  const toastTimerRef = useRef(null)

  // Unlock browser AudioContext after the user's first tap/click so notification
  // chimes are allowed to play automatically when alerts arrive later.
  useEffect(() => {
    const unlock = () => unlockNotificationSound()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const showAlert = useCallback(
    ({ title, body, to }) => {
      setToast({ title, body, to })
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      toastTimerRef.current = setTimeout(() => setToast(null), 6500)

      if (soundEnabled) {
        playNotificationSound()
      }

      if (
        browserNotifsEnabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            icon: '/favicon.svg',
            silent: !soundEnabled,
          })
        } catch {
          // Ignore browsers that restrict Notification constructor
        }
      }
    },
    [browserNotifsEnabled, soundEnabled],
  )

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(SOUND_NOTIF_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      if (next) {
        unlockNotificationSound()
        playNotificationSound()
      }
      return next
    })
  }, [])

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(null)
  }, [])

  const toggleBrowserNotifs = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return

    if (browserNotifsEnabled) {
      setBrowserNotifsEnabled(false)
      try {
        localStorage.setItem(BROWSER_NOTIF_KEY, 'false')
      } catch {
        // Ignore storage errors
      }
      return
    }

    const permission =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()

    if (permission === 'granted') {
      setBrowserNotifsEnabled(true)
      try {
        localStorage.setItem(BROWSER_NOTIF_KEY, 'true')
      } catch {
        // Ignore storage errors
      }
      setToast({
        title: 'Browser alerts enabled!',
        body: 'You will get popups when new Lost or Found items are posted.',
        to: '/browse',
      })
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      toastTimerRef.current = setTimeout(() => setToast(null), 4500)
    }
  }, [browserNotifsEnabled])

  const refreshItems = useCallback(async () => {
    if (!user) {
      setItems([])
      return
    }
    setLoading(true)
    setError('')
    const { data, error: fetchError } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setLoading(false)
      return
    }

    setItems((data ?? []).map(fromDbRow))
    setLoading(false)
  }, [user])

  useEffect(() => {
    refreshItems()
  }, [refreshItems])

  // Subscribe to live item changes across all SRKR users
  useEffect(() => {
    if (!user) return undefined

    const channel = supabase
      .channel('lostlink-items-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'items' },
        (payload) => {
          const newItem = fromDbRow(payload.new)
          setItems((prev) =>
            prev.some((i) => i.id === newItem.id) ? prev : [newItem, ...prev],
          )
          if (newItem.userId !== user.id) {
            const isLost = newItem.type === 'lost'
            showAlert({
              title: isLost
                ? `New Lost Item: ${newItem.title}`
                : `New Found Item: ${newItem.title}`,
              body: `${newItem.category} · ${newItem.location}`,
              to: `/item/${newItem.id}`,
            })
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'items' },
        (payload) => {
          const updated = fromDbRow(payload.new)
          setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))

          if (updated.userId === user.id && updated.status === 'pending' && updated.claim) {
            showAlert({
              title: `Claim Request: ${updated.title}`,
              body: `${updated.claim.name} wants to review this item.`,
              to: `/item/${updated.id}`,
            })
          } else if (updated.claimedBy === user.id && updated.status === 'claimed') {
            showAlert({
              title: `Claim Approved: ${updated.title}`,
              body: `Reach out to ${updated.contactName} for handover.`,
              to: `/item/${updated.id}`,
            })
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'items' },
        (payload) => {
          const deletedId = payload.old?.id
          if (deletedId) {
            setItems((prev) => prev.filter((i) => i.id !== deletedId))
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, showAlert])

  const uploadItemImage = async (file) => {
    if (!file) return { url: null, error: null }
    const ext = file.type === 'image/png' ? 'png' : 'jpg'
    const filePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('item-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      })

    if (uploadError) {
      return { url: null, error: uploadError.message }
    }

    const { data } = supabase.storage.from('item-images').getPublicUrl(filePath)
    return { url: data.publicUrl, error: null }
  }

  const addItem = async (item) => {
    if (!user) return { ok: false, error: 'You must be signed in to report an item.' }

    let finalImageUrl = null
    if (item.imageFile) {
      const { url, error: uploadError } = await uploadItemImage(item.imageFile)
      if (uploadError) {
        return { ok: false, error: `Image upload failed: ${uploadError}` }
      }
      finalImageUrl = url
    }

    const payload = {
      user_id: user.id,
      type: item.type,
      status: item.type,
      title: item.title,
      category: item.category,
      description: item.description,
      location: item.location,
      date: item.date,
      image_url: finalImageUrl,
      contact_name: item.contactName,
      contact_branch: item.contactBranch,
      contact_reg_no: item.contactRegNo,
      contact_phone: item.contactPhone,
    }

    const { data, error: insertError } = await supabase
      .from('items')
      .insert(payload)
      .select()
      .single()

    if (insertError) {
      return { ok: false, error: insertError.message }
    }

    const newItem = fromDbRow(data)
    setItems((prev) => (prev.some((i) => i.id === newItem.id) ? prev : [newItem, ...prev]))
    return { ok: true, item: newItem }
  }

  const claimItem = async (itemId, claim) => {
    if (!user) return { ok: false, error: 'You must be signed in to claim an item.' }

    const { data, error: updateError } = await supabase
      .from('items')
      .update({
        status: 'pending',
        claim,
        claimed_by: user.id,
      })
      .eq('id', itemId)
      .select()
      .single()

    if (updateError) {
      return { ok: false, error: updateError.message }
    }

    const updated = fromDbRow(data)
    setItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
    return { ok: true, item: updated }
  }

  const approveClaim = async (itemId) => {
    if (!user) return { ok: false, error: 'You must be signed in to approve a claim.' }

    let query = supabase
      .from('items')
      .update({ status: 'claimed' })
      .eq('id', itemId)

    if (user.role !== 'admin') {
      query = query.eq('user_id', user.id)
    }

    const { data, error: updateError } = await query.select().single()

    if (updateError) {
      return { ok: false, error: updateError.message }
    }

    const updated = fromDbRow(data)
    setItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
    return { ok: true, item: updated }
  }

  const rejectClaim = async (itemId, originalType) => {
    if (!user) return { ok: false, error: 'You must be signed in to reject a claim.' }

    let query = supabase
      .from('items')
      .update({
        status: originalType,
        claim: null,
        claimed_by: null,
      })
      .eq('id', itemId)

    if (user.role !== 'admin') {
      query = query.eq('user_id', user.id)
    }

    const { data, error: updateError } = await query.select().single()

    if (updateError) {
      return { ok: false, error: updateError.message }
    }

    const updated = fromDbRow(data)
    setItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
    return { ok: true, item: updated }
  }

  const deleteItem = async (itemId) => {
    if (!user) return { ok: false, error: 'You must be signed in to delete an item.' }

    let query = supabase.from('items').delete().eq('id', itemId)

    if (user.role !== 'admin') {
      query = query.eq('user_id', user.id)
    }

    const { error: deleteError } = await query

    if (deleteError) {
      return { ok: false, error: deleteError.message }
    }

    setItems((prev) => prev.filter((item) => item.id !== itemId))
    return { ok: true }
  }

  const getItemById = (id) => items.find((item) => item.id === id)

  return (
    <ItemsContext.Provider
      value={{
        items,
        loading,
        error,
        toast,
        dismissToast,
        browserNotifsEnabled,
        toggleBrowserNotifs,
        soundEnabled,
        toggleSound,
        refreshItems,
        addItem,
        claimItem,
        approveClaim,
        rejectClaim,
        deleteItem,
        getItemById,
      }}
    >
      {children}
    </ItemsContext.Provider>
  )
}

export function useItems() {
  const context = useContext(ItemsContext)
  if (!context) {
    throw new Error('useItems must be used inside an ItemsProvider')
  }
  return context
}
