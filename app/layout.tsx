import type { Metadata } from 'next'
import { Anton, Inter_Tight, JetBrains_Mono } from 'next/font/google'
import SmoothScroll from '@/components/motion/SmoothScroll'
import Cursor from '@/components/motion/Cursor'
import BasketPill from '@/components/BasketPill'
import WhatsAppButton from '@/components/WhatsAppButton'
import { BasketProvider } from '@/lib/basket'
import { AuthProvider } from '@/lib/auth'
import './globals.css'

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton' })
const grotesk = Inter_Tight({ subsets: ['latin'], weight: ['400', '500', '600', '800'], variable: '--font-grotesk' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'Laundry Hub | Pickup & delivery laundry in Nairobi',
  description: 'Book a pickup: wash & fold, dry cleaning, ironing, bedding, shoes and curtains. Pay with M-Pesa or card.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${grotesk.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll />
        <AuthProvider>
          <BasketProvider>
            {children}
            <BasketPill />
          </BasketProvider>
        </AuthProvider>
        <WhatsAppButton />
        <Cursor />
      </body>
    </html>
  )
}
