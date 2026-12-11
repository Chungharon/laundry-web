import type { NextConfig } from 'next'

/**
 * The browser only ever talks to this site. `/api/*` is proxied to the Django API
 * (laundryRocket), so its sign-in cookies are first-party: no CORS, no third-party
 * cookie problems. Set DJANGO_API_URL per environment (Vercel project settings).
 */
const DJANGO_API_URL = (process.env.DJANGO_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${DJANGO_API_URL}/api/:path*` }]
  },
}

export default nextConfig
