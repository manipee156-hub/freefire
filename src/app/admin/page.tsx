'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
      setLoading(false)
    } else {
      // Hard redirect to ensure cookies are properly set
      window.location.replace('/admin/dashboard')
    }
  }

  return (
    <div className="hex-bg min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-4xl mb-3">🔐</div>
          <h1 className="font-display font-black text-2xl text-white">ADMIN LOGIN</h1>
          <p className="text-slate-500 text-sm mt-1 font-mono">FF Diamonds DZ</p>
        </div>

        <div className="rounded-lg p-8" style={{ background: 'rgba(13,15,26,0.95)', border: '1px solid rgba(255,69,0,0.2)' }}>
          <div className="h-0.5 w-full mb-8 -mt-1 rounded" style={{ background: 'linear-gradient(90deg, #FF4500, #FFD700, #FF4500)' }} />

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block font-mono text-xs text-slate-400 mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="neon-input w-full rounded px-4 py-3 text-sm font-mono"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-slate-400 mb-2">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="neon-input w-full rounded px-4 py-3 text-sm font-mono"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="rounded p-3 font-mono text-xs" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.3)', color: '#FF6B35' }}>
                ⚠ {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-fire w-full py-3 rounded">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  جاري الدخول...
                </span>
              ) : 'دخول'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-700 mt-6 font-mono">
          للأدمن فقط · Admin access only
        </p>
      </div>
    </div>
  )
}