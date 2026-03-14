'use client'
import Link from 'next/link'

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl" style={{ background: 'rgba(5,5,7,0.9)', borderBottom: '1px solid rgba(255,69,0,0.12)' }}>
      <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, transparent, #FF4500, #FFD700, #FF4500, transparent)' }} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl animate-float">💎</span>
          <div>
            <span className="font-display font-black text-lg tracking-widest" style={{ color: '#FF4500' }}>FF</span>
            <span className="font-display font-black text-lg tracking-widest text-white">DIAMONDS</span>
            <span className="font-display font-bold text-xs ml-1 tracking-widest" style={{ color: '#FFD700' }}>DZ</span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 border rounded px-3 py-1" style={{ borderColor: 'rgba(255,69,0,0.2)', background: 'rgba(255,69,0,0.05)' }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00FF64' }} />
            <span className="font-mono text-xs" style={{ color: '#00FF64' }}>ONLINE</span>
          </div>
          <Link
            href="/order"
            className="btn-fire text-xs px-4 py-2 rounded"
            style={{ fontSize: '11px' }}
          >
            اشتري الآن
          </Link>
        </div>
      </div>
    </nav>
  )
}
