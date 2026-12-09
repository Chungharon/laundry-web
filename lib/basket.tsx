'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { quote, type BasketLine } from './pricing'

type BasketState = {
  lines: BasketLine[]
  ready: boolean
  add: (line: BasketLine) => void
  update: (slug: string, patch: Partial<BasketLine>) => void
  remove: (slug: string) => void
  clear: () => void
  count: number
  estimate: number
}

const BasketContext = createContext<BasketState | null>(null)
const KEY = 'laundryhub.basket'

/** Basket kept in the visitor's browser so it survives page changes and reloads. */
export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<BasketLine[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      if (saved) setLines(JSON.parse(saved))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {}
  }, [lines, ready])

  // One line per service: adding again replaces it
  const add = useCallback((line: BasketLine) => {
    setLines((ls) => [...ls.filter((l) => l.slug !== line.slug), line])
  }, [])
  const update = useCallback((slug: string, patch: Partial<BasketLine>) => {
    setLines((ls) => ls.map((l) => (l.slug === slug ? { ...l, ...patch } : l)))
  }, [])
  const remove = useCallback((slug: string) => setLines((ls) => ls.filter((l) => l.slug !== slug)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(
    () => ({ lines, ready, add, update, remove, clear, count: lines.length, estimate: quote(lines).items }),
    [lines, ready, add, update, remove, clear]
  )
  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>
}

export function useBasket() {
  const ctx = useContext(BasketContext)
  if (!ctx) throw new Error('useBasket must be used inside <BasketProvider>')
  return ctx
}
