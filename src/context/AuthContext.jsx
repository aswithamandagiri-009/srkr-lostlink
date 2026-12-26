import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// AuthContext manages real authentication using Supabase Auth + the `profiles` table.
// Students only see and enter Registration Number + Password — internally we map
// the registration number to a synthetic email address for Supabase Auth.

const AuthContext = createContext(null)

function normalizeRegNo(regNo) {
  return (regNo ?? '').replace(/\s+/g, '').toUpperCase()
}

function regNoToEmail(regNo) {
  return `regno-${normalizeRegNo(regNo).toLowerCase()}@lostlink.app`
}

async function fetchProfile(authUser) {
  if (!authUser) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, branch, reg_no, phone, role')
    .eq('id', authUser.id)
    .maybeSingle()

  if (data) {
    return {
      id: data.id,
      name: data.name,
      branch: data.branch,
      regNo: data.reg_no,
      phone: data.phone,
      role: data.role ?? 'student',
    }
  }

  // Fallback if the optional `role` column SQL hasn't been run yet
  if (error) {
    const { data: basic } = await supabase
      .from('profiles')
      .select('id, name, branch, reg_no, phone')
      .eq('id', authUser.id)
      .maybeSingle()

    if (basic) {
      return {
        id: basic.id,
        name: basic.name,
        branch: basic.branch,
        regNo: basic.reg_no,
        phone: basic.phone,
        role: 'student',
      }
    }
  }

  // Fallback to Auth metadata if the profile row wasn't created yet
  const meta = authUser.user_metadata ?? {}
  return {
    id: authUser.id,
    name: meta.name ?? 'Student',
    branch: meta.branch ?? '',
    regNo: meta.reg_no ?? '',
    phone: meta.phone ?? '',
    role: 'student',
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!active) return
      if (session?.user) {
        const profile = await fetchProfile(session.user)
        if (active) setUser(profile)
      }
      if (active) setLoading(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null)
        setLoading(false)
        return
      }
      // Defer Supabase query outside the synchronous auth callback
      setTimeout(async () => {
        if (!active) return
        const profile = await fetchProfile(session.user)
        if (active) {
          setUser(profile)
          setLoading(false)
        }
      }, 0)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async ({ name, branch, phone, regNo, password }) => {
    const normalizedRegNo = normalizeRegNo(regNo)
    const cleanName = name.trim()
    const cleanBranch = branch.trim()
    const cleanPhone = phone.trim()

    const { data, error } = await supabase.auth.signUp({
      email: regNoToEmail(normalizedRegNo),
      password,
      options: {
        data: {
          name: cleanName,
          branch: cleanBranch,
          reg_no: normalizedRegNo,
          phone: cleanPhone,
        },
      },
    })

    if (error) {
      if (error.message.toLowerCase().includes('already registered')) {
        return {
          ok: false,
          error: 'An account with this registration number already exists. Please sign in.',
        }
      }
      return { ok: false, error: error.message }
    }

    if (!data.user) {
      return { ok: false, error: 'Could not create account. Please try again.' }
    }

    if (!data.session) {
      return {
        ok: false,
        error:
          'Account created, but email confirmation is still turned ON in Supabase. Turn off "Confirm email" under Authentication → Sign In / Providers → Email.',
      }
    }

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: data.user.id,
      name: cleanName,
      branch: cleanBranch,
      reg_no: normalizedRegNo,
      phone: cleanPhone,
    })

    if (profileError) {
      if (profileError.code === '23505') {
        return {
          ok: false,
          error: 'An account with this registration number already exists. Please sign in.',
        }
      }
      return { ok: false, error: profileError.message }
    }

    const sessionUser = {
      id: data.user.id,
      name: cleanName,
      branch: cleanBranch,
      regNo: normalizedRegNo,
      phone: cleanPhone,
    }
    setUser(sessionUser)
    return { ok: true, user: sessionUser }
  }

  const signIn = async ({ regNo, password }) => {
    const normalizedRegNo = normalizeRegNo(regNo)

    const { data, error } = await supabase.auth.signInWithPassword({
      email: regNoToEmail(normalizedRegNo),
      password,
    })

    if (error) {
      if (error.message.toLowerCase().includes('invalid login credentials')) {
        return {
          ok: false,
          error: 'Invalid registration number or password. Please check and try again.',
        }
      }
      return { ok: false, error: error.message }
    }

    const profile = await fetchProfile(data.user)
    setUser(profile)
    return { ok: true, user: profile }
  }

  const updateProfile = async ({ name, branch, phone }) => {
    if (!user) return { ok: false, error: 'You must be signed in to update your profile.' }

    const cleanName = name.trim()
    const cleanBranch = branch.trim()
    const cleanPhone = phone.trim()

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        name: cleanName,
        branch: cleanBranch,
        phone: cleanPhone,
      })
      .eq('id', user.id)

    if (profileError) {
      return { ok: false, error: profileError.message }
    }

    // Keep auth metadata in sync as a fallback
    await supabase.auth.updateUser({
      data: { name: cleanName, branch: cleanBranch, phone: cleanPhone },
    })

    const updatedUser = {
      ...user,
      name: cleanName,
      branch: cleanBranch,
      phone: cleanPhone,
    }
    setUser(updatedUser)
    return { ok: true, user: updatedUser }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
