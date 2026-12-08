/** Kenyan mobile number → 2547XXXXXXXX / 2541XXXXXXXX, or null if invalid. */
export function normalizeKePhone(input: string): string | null {
  const d = input.replace(/[^\d]/g, '')
  let n = d
  if (n.startsWith('254')) n = n.slice(3)
  else if (n.startsWith('0')) n = n.slice(1)
  if (!/^[17]\d{8}$/.test(n)) return null
  return '254' + n
}

export function prettyKePhone(n: string) {
  const m = n.match(/^254(\d{3})(\d{3})(\d{3})$/)
  return m ? `+254 ${m[1]} ${m[2]} ${m[3]}` : n
}
