'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, Order } from '@/lib/supabase'
import Image from 'next/image'
import Link from 'next/link'

export default function AdminDashboardPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [search, setSearch] = useState('')

  // Auth check
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace('/admin')
      } else {
        setUser(data.user)
        fetchOrders()
      }
    })
  }, [])

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setOrders(data || [])
    setLoading(false)
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    router.replace('/admin')
  }

  async function updateStatus(id: string, status: 'pending' | 'completed') {
    setUpdating(id)
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (!error) setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    setUpdating(null)
  }

  const filtered = orders.filter(o => {
    const matchStatus = filter === 'all' || o.status === filter
    const matchSearch = !search ||
      o.player_id.toLowerCase().includes(search.toLowerCase()) ||
      o.phone.includes(search) ||
      o.email.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    completed: orders.filter(o => o.status === 'completed').length,
    revenue: orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.price, 0),
  }

  if (!user) {
    return (
      <div className="hex-bg min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-flame/30 border-t-flame animate-spin" style={{ borderTopColor: '#FF4500' }} />
      </div>
    )
  }

  return (
    <div className="hex-bg min-h-screen text-slate-300">
      {/* Screenshot modal */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.9)' }}
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-lg w-full">
            <img src={previewImg} alt="Payment screenshot" className="w-full rounded-lg max-h-screen object-contain" />
            <button
              className="absolute -top-4 -right-4 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
              style={{ background: '#FF4500', color: 'white' }}
              onClick={() => setPreviewImg(null)}
            >✕</button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl" style={{ background: 'rgba(5,5,7,0.95)', borderBottom: '1px solid rgba(255,69,0,0.12)' }}>
        <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, transparent, #FF4500, #FFD700, #FF4500, transparent)' }} />
        <div className="max-w-full px-4 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-2xl">💎</span>
            <div>
              <span className="font-display font-black text-sm" style={{ color: '#FF4500' }}>FF DIAMONDS DZ</span>
              <span className="font-mono text-xs ml-2 px-2 py-0.5 rounded" style={{ background: 'rgba(255,69,0,0.1)', color: '#FF6B35', border: '1px solid rgba(255,69,0,0.2)' }}>
                ADMIN
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard/packages"
              className="font-mono text-xs px-3 py-1.5 rounded transition-all"
              style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)', color: '#FFD700' }}
            >
              💎 إدارة الباقات
            </Link>
            <span className="hidden sm:block font-mono text-xs text-slate-600">{user?.email}</span>
            <button
              onClick={fetchOrders}
              className="font-mono text-xs px-3 py-1.5 rounded transition-all"
              style={{ border: '1px solid rgba(255,69,0,0.2)', color: '#FF6B35' }}
            >
              ↻ تحديث
            </button>
            <button
              onClick={signOut}
              className="font-mono text-xs px-3 py-1.5 rounded transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-full px-4 sm:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'إجمالي الطلبات', val: stats.total, color: '#FF6B35', bg: 'rgba(255,69,0,0.08)', bd: 'rgba(255,69,0,0.15)' },
            { label: 'قيد الانتظار', val: stats.pending, color: '#FFA500', bg: 'rgba(255,165,0,0.08)', bd: 'rgba(255,165,0,0.2)' },
            { label: 'مكتملة', val: stats.completed, color: '#00FF64', bg: 'rgba(0,255,100,0.05)', bd: 'rgba(0,255,100,0.15)' },
            { label: 'الإيرادات (DZD)', val: stats.revenue.toLocaleString(), color: '#FFD700', bg: 'rgba(255,215,0,0.05)', bd: 'rgba(255,215,0,0.15)' },
          ].map(s => (
            <div key={s.label} className="rounded-lg p-5" style={{ background: s.bg, border: `1px solid ${s.bd}` }}>
              <div className="font-display font-black text-3xl" style={{ color: s.color }}>{s.val}</div>
              <div className="font-mono text-xs text-slate-600 mt-1 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="rounded-lg p-4 mb-4 flex flex-wrap items-center gap-3" style={{ background: 'rgba(13,15,26,0.8)', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex gap-1">
            {(['all', 'pending', 'completed'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="font-mono text-xs px-3 py-1.5 rounded transition-all"
                style={filter === f
                  ? { background: '#FF4500', color: 'white' }
                  : { border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }
                }
              >
                {f === 'all' ? 'الكل' : f === 'pending' ? 'انتظار' : 'مكتمل'}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث بـ Player ID / هاتف / إيميل..."
            className="neon-input flex-1 min-w-48 rounded px-3 py-1.5 text-xs font-mono"
          />
          <span className="font-mono text-xs text-slate-600 ml-auto">{filtered.length} طلب</span>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded p-3 mb-4 font-mono text-sm" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.3)', color: '#FF6B35' }}>
            ⚠ {error}
          </div>
        )}

        {/* Table */}
        <div className="rounded-lg overflow-hidden" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  {['Player ID', 'الهاتف', 'البريد', 'الباقة', 'السعر', 'الصورة', 'الحالة', 'التاريخ', 'إجراء'].map(h => (
                    <th key={h} className="text-left font-mono text-xs px-4 py-3 whitespace-nowrap" style={{ color: 'rgba(255,69,0,0.4)', letterSpacing: '0.1em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(255,69,0,0.2)', borderTopColor: '#FF4500' }} />
                        <span className="font-mono text-xs text-slate-600">جاري التحميل...</span>
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16 font-mono text-xs text-slate-600">
                      لا توجد طلبات
                    </td>
                  </tr>
                ) : (
                  filtered.map(order => (
                    <tr
                      key={order.id}
                      className="transition-colors"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.025)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,69,0,0.03)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Player ID */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm text-white">{order.player_id}</span>
                      </td>

                      {/* Phone */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-400">{order.phone}</span>
                      </td>

                      {/* Email */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-500 max-w-32 truncate block">{order.email}</span>
                      </td>

                      {/* Package */}
                      <td className="px-4 py-3">
                        <span className="font-display font-bold text-sm text-white">💎 {order.package}</span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3">
                        <span className="font-display font-bold text-sm" style={{ color: '#FFD700' }}>{order.price.toLocaleString()} DZD</span>
                      </td>

                      {/* Screenshot */}
                      <td className="px-4 py-3">
                        {order.screenshot_url ? (
                          <button
                            onClick={() => setPreviewImg(order.screenshot_url)}
                            className="font-mono text-xs px-3 py-1 rounded transition-all"
                            style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)', color: '#FFD700' }}
                          >
                            👁 عرض
                          </button>
                        ) : (
                          <span className="text-xs text-slate-600 font-mono">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <span className={`font-mono text-xs px-2 py-0.5 rounded ${order.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {order.status === 'completed' ? '✓ مكتمل' : '⏳ انتظار'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-600">
                          {new Date(order.created_at).toLocaleDateString('ar-DZ')}
                        </span>
                        <br />
                        <span className="font-mono text-xs text-slate-700">
                          {new Date(order.created_at).toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        {order.status === 'pending' ? (
                          <button
                            onClick={() => updateStatus(order.id, 'completed')}
                            disabled={updating === order.id}
                            className="font-mono text-xs px-3 py-1.5 rounded transition-all disabled:opacity-40"
                            style={{ background: 'rgba(0,255,100,0.1)', border: '1px solid rgba(0,255,100,0.25)', color: '#00FF64' }}
                          >
                            {updating === order.id ? '...' : '✓ تأكيد'}
                          </button>
                        ) : (
                          <button
                            onClick={() => updateStatus(order.id, 'pending')}
                            disabled={updating === order.id}
                            className="font-mono text-xs px-3 py-1.5 rounded transition-all disabled:opacity-40"
                            style={{ border: '1px solid rgba(255,255,255,0.08)', color: '#64748b' }}
                          >
                            {updating === order.id ? '...' : '↩ رجوع'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}