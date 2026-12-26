import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

// ItemsContext reads and writes real LostLink data in Supabase (`items` table
// and `item-images` storage bucket), converting snake_case columns into the
// camelCase shape used by all existing pages and components.

const ItemsContext = createContext(null)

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

export function ItemsProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    setItems((prev) => [newItem, ...prev])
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

    const { data, error: updateError } = await supabase
      .from('items')
      .update({ status: 'claimed' })
      .eq('id', itemId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      return { ok: false, error: updateError.message }
    }

    const updated = fromDbRow(data)
    setItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
    return { ok: true, item: updated }
  }

  const rejectClaim = async (itemId, originalType) => {
    if (!user) return { ok: false, error: 'You must be signed in to reject a claim.' }

    const { data, error: updateError } = await supabase
      .from('items')
      .update({
        status: originalType,
        claim: null,
        claimed_by: null,
      })
      .eq('id', itemId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      return { ok: false, error: updateError.message }
    }

    const updated = fromDbRow(data)
    setItems((prev) => prev.map((item) => (item.id === itemId ? updated : item)))
    return { ok: true, item: updated }
  }

  const deleteItem = async (itemId) => {
    if (!user) return { ok: false, error: 'You must be signed in to delete an item.' }

    const { error: deleteError } = await supabase
      .from('items')
      .delete()
      .eq('id', itemId)
      .eq('user_id', user.id)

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
