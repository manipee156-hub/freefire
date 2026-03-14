import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FF Diamonds DZ — شراء ماسات فري فاير في الجزائر',
  description: 'اشتري ماسات فري فاير بأسعار منخفضة مع الدفع عبر BaridiMob',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="ltr">
      <body>{children}</body>
    </html>
  )
}
