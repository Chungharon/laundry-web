'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getCurrentCustomer, saveCustomer, signOutCustomer, type Customer, type Failure } from './backend'

type AuthState = {
  customer: Customer | null
  /** False until we know whether someone is signed in. */
  ready: boolean
  /** Call after any step that returns a customer (sign in, sign up, change phone/password). */
  signedIn: (c: Customer) => void
  /** Saves the name and addresses. Resolves to null on success, or why it failed. */
  update: (c: Customer) => Promise<Failure | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

/** Who is signed in. The account itself lives in the Django API (see lib/backend.ts). */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    getCurrentCustomer().then((c) => {
      setCustomer(c)
      setReady(true)
    })
  }, [])

  const signedIn = useCallback((c: Customer) => setCustomer(c), [])
  const update = useCallback(async (c: Customer) => {
    const res = await saveCustomer(c)
    if (!res.ok) return res
    setCustomer(res.customer)
    return null
  }, [])
  const signOut = useCallback(async () => {
    await signOutCustomer()
    setCustomer(null)
  }, [])

  const value = useMemo(() => ({ customer, ready, signedIn, update, signOut }), [customer, ready, signedIn, update, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

export const firstName = (c: Customer | null) => c?.name.trim().split(/\s+/)[0] || ''
