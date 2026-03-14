'use client'
import { useEffect, useState } from 'react'
import { supabase, DBPackage } from '@/lib/supabase'
import Link from 'next/link'

const EMPTY_FORM = { label: '', diamonds: '', price: '', is_popular: false, is_active: true, sort_order: '' }

export default function PackagesPage() {
    const [packages, setPackages] = useState<DBPackage[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState<string | null>(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [user, setUser] = useState<any>(null)

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [form, setForm] = useState(EMPTY_FORM)

    // Auth check
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (!session) { window.location.href = '/admin'; return }
            setUser(session.user)
            fetchPackages()
        })
    }, [])

    async function fetchPackages() {
        setLoading(true)
        const { data, error } = await supabase
            .from('packages')
            .select('*')
            .order('sort_order', { ascending: true })
        if (error) setError(error.message)
        else setPackages(data || [])
        setLoading(false)
    }

    function openAdd() {
        setEditingId(null)
        setForm(EMPTY_FORM)
        setError('')
        setShowModal(true)
    }

    function openEdit(pkg: DBPackage) {
        setEditingId(pkg.id)
        setForm({
            label: pkg.label,
            diamonds: String(pkg.diamonds),
            price: String(pkg.price),
            is_popular: pkg.is_popular,
            is_active: pkg.is_active,
            sort_order: String(pkg.sort_order),
        })
        setError('')
        setShowModal(true)
    }

    function closeModal() {
        setShowModal(false)
        setEditingId(null)
        setForm(EMPTY_FORM)
        setError('')
    }

    function showMsg(msg: string) {
        setSuccess(msg)
        setTimeout(() => setSuccess(''), 3000)
    }

    async function handleSave() {
        if (!form.label.trim()) return setError('يرجى إدخال اسم الباقة')
        if (!form.diamonds || isNaN(Number(form.diamonds)) || Number(form.diamonds) <= 0)
            return setError('يرجى إدخال عدد جواهر صحيح')
        if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
            return setError('يرجى إدخال سعر صحيح')

        setSaving(true)
        setError('')

        const payload = {
            label: form.label.trim(),
            diamonds: Number(form.diamonds),
            price: Number(form.price),
            is_popular: form.is_popular,
            is_active: form.is_active,
            sort_order: form.sort_order ? Number(form.sort_order) : packages.length + 1,
        }

        if (editingId) {
            const { error } = await supabase.from('packages').update(payload).eq('id', editingId)
            if (error) { setError(error.message); setSaving(false); return }
            showMsg('✓ تم تعديل الباقة بنجاح')
        } else {
            const { error } = await supabase.from('packages').insert([payload])
            if (error) { setError(error.message); setSaving(false); return }
            showMsg('✓ تم إضافة الباقة بنجاح')
        }

        await fetchPackages()
        setSaving(false)
        closeModal()
    }

    async function handleDelete(id: string) {
        if (!confirm('هل أنت متأكد من حذف هذه الباقة؟')) return
        setDeleting(id)
        const { error } = await supabase.from('packages').delete().eq('id', id)
        if (error) setError(error.message)
        else { showMsg('✓ تم حذف الباقة'); await fetchPackages() }
        setDeleting(null)
    }

    async function toggleActive(pkg: DBPackage) {
        const { error } = await supabase
            .from('packages')
            .update({ is_active: !pkg.is_active })
            .eq('id', pkg.id)
        if (!error) setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, is_active: !p.is_active } : p))
    }

    async function togglePopular(pkg: DBPackage) {
        const { error } = await supabase
            .from('packages')
            .update({ is_popular: !pkg.is_popular })
            .eq('id', pkg.id)
        if (!error) setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, is_popular: !p.is_popular } : p))
    }

    if (!user) return (
        <div className="hex-bg min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(255,69,0,0.2)', borderTopColor: '#FF4500' }} />
        </div>
    )

    return (
        <div className="hex-bg min-h-screen text-slate-300">
            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)' }}>
                    <div className="w-full max-w-md rounded-xl overflow-hidden" style={{ background: '#0D0F1A', border: '1px solid rgba(255,69,0,0.3)' }}>
                        {/* Modal header */}
                        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <h2 className="font-display font-bold text-white text-lg">
                                {editingId ? '✏️ تعديل الباقة' : '➕ إضافة باقة جديدة'}
                            </h2>
                            <button onClick={closeModal} className="text-slate-500 hover:text-white transition-colors text-xl">✕</button>
                        </div>

                        {/* Modal body */}
                        <div className="p-6 space-y-4">
                            {/* Label */}
                            <div>
                                <label className="block font-mono text-xs text-slate-500 mb-1.5">اسم الباقة *</label>
                                <input
                                    type="text"
                                    value={form.label}
                                    onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                                    placeholder="مثال: 572 Diamonds"
                                    className="neon-input w-full rounded px-4 py-2.5 text-sm font-mono"
                                />
                            </div>

                            {/* Diamonds + Price */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-mono text-xs text-slate-500 mb-1.5">عدد الجواهر 💎 *</label>
                                    <input
                                        type="number"
                                        value={form.diamonds}
                                        onChange={e => setForm(f => ({ ...f, diamonds: e.target.value }))}
                                        placeholder="572"
                                        min="1"
                                        className="neon-input w-full rounded px-4 py-2.5 text-sm font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-mono text-xs text-slate-500 mb-1.5">السعر (DZD) *</label>
                                    <input
                                        type="number"
                                        value={form.price}
                                        onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                        placeholder="1000"
                                        min="1"
                                        className="neon-input w-full rounded px-4 py-2.5 text-sm font-mono"
                                    />
                                </div>
                            </div>

                            {/* Sort order */}
                            <div>
                                <label className="block font-mono text-xs text-slate-500 mb-1.5">ترتيب العرض</label>
                                <input
                                    type="number"
                                    value={form.sort_order}
                                    onChange={e => setForm(f => ({ ...f, sort_order: e.target.value }))}
                                    placeholder="1, 2, 3..."
                                    min="1"
                                    className="neon-input w-full rounded px-4 py-2.5 text-sm font-mono"
                                />
                            </div>

                            {/* Toggles */}
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <div
                                        onClick={() => setForm(f => ({ ...f, is_popular: !f.is_popular }))}
                                        className="w-10 h-5 rounded-full relative transition-all cursor-pointer"
                                        style={{ background: form.is_popular ? '#FF4500' : 'rgba(255,255,255,0.1)' }}
                                    >
                                        <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all" style={{ left: form.is_popular ? '22px' : '2px' }} />
                                    </div>
                                    <span className="text-xs text-slate-400 font-mono">الأكثر طلباً ⭐</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <div
                                        onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                                        className="w-10 h-5 rounded-full relative transition-all cursor-pointer"
                                        style={{ background: form.is_active ? '#00C851' : 'rgba(255,255,255,0.1)' }}
                                    >
                                        <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all" style={{ left: form.is_active ? '22px' : '2px' }} />
                                    </div>
                                    <span className="text-xs text-slate-400 font-mono">مفعّلة ✅</span>
                                </label>
                            </div>

                            {/* Preview */}
                            {form.diamonds && form.price && (
                                <div className="rounded-lg p-3 text-center" style={{ background: 'rgba(255,69,0,0.06)', border: '1px solid rgba(255,69,0,0.15)' }}>
                                    <p className="font-mono text-xs text-slate-500 mb-1">معاينة الباقة</p>
                                    <div className="text-2xl mb-1">💎</div>
                                    <div className="font-display font-bold text-white">{Number(form.diamonds).toLocaleString()} Diamonds</div>
                                    <div className="font-display font-bold text-lg mt-1" style={{ color: '#FFD700' }}>{Number(form.price).toLocaleString()} DZD</div>
                                </div>
                            )}

                            {error && (
                                <div className="rounded p-2.5 font-mono text-xs" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.3)', color: '#FF6B35' }}>
                                    ⚠ {error}
                                </div>
                            )}
                        </div>

                        {/* Modal footer */}
                        <div className="px-6 pb-6 flex gap-3">
                            <button onClick={closeModal} className="flex-1 py-2.5 rounded font-mono text-sm transition-all" style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#64748b' }}>
                                إلغاء
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="btn-fire flex-1 py-2.5 rounded text-sm disabled:opacity-50"
                            >
                                {saving ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                        جاري الحفظ...
                                    </span>
                                ) : editingId ? '💾 حفظ التعديلات' : '➕ إضافة الباقة'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="sticky top-0 z-40 backdrop-blur-xl" style={{ background: 'rgba(5,5,7,0.95)', borderBottom: '1px solid rgba(255,69,0,0.12)' }}>
                <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, transparent, #FF4500, #FFD700, #FF4500, transparent)' }} />
                <div className="max-w-full px-4 sm:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/admin/dashboard" className="font-mono text-xs text-slate-500 hover:text-white transition-colors">
                            ← لوحة التحكم
                        </Link>
                        <span className="text-slate-700">/</span>
                        <span className="font-display font-bold text-white text-sm">إدارة الباقات</span>
                    </div>
                    <button onClick={openAdd} className="btn-fire text-xs px-4 py-2 rounded flex items-center gap-1.5">
                        ➕ باقة جديدة
                    </button>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8">

                {/* Success message */}
                {success && (
                    <div className="rounded-lg p-3 mb-6 font-mono text-sm text-center" style={{ background: 'rgba(0,200,81,0.1)', border: '1px solid rgba(0,200,81,0.25)', color: '#00C851' }}>
                        {success}
                    </div>
                )}

                {/* Stats bar */}
                <div className="grid grid-cols-3 gap-3 mb-8">
                    {[
                        { label: 'إجمالي الباقات', val: packages.length, color: '#FF6B35' },
                        { label: 'مفعّلة', val: packages.filter(p => p.is_active).length, color: '#00FF64' },
                        { label: 'معطّلة', val: packages.filter(p => !p.is_active).length, color: '#94a3b8' },
                    ].map(s => (
                        <div key={s.label} className="rounded-lg p-4" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="font-display font-black text-2xl" style={{ color: s.color }}>{s.val}</div>
                            <div className="font-mono text-xs text-slate-600 mt-0.5">{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Packages grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(255,69,0,0.2)', borderTopColor: '#FF4500' }} />
                    </div>
                ) : packages.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-4xl mb-4">📦</div>
                        <p className="font-display font-bold text-white text-xl mb-2">لا توجد باقات</p>
                        <p className="text-slate-500 text-sm mb-6">ابدأ بإضافة باقتك الأولى</p>
                        <button onClick={openAdd} className="btn-fire px-8 py-3 rounded">➕ إضافة باقة</button>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                        {packages.map(pkg => (
                            <div
                                key={pkg.id}
                                className="rounded-xl overflow-hidden transition-all"
                                style={{
                                    background: 'rgba(13,15,26,0.95)',
                                    border: `1px solid ${pkg.is_active ? 'rgba(255,69,0,0.2)' : 'rgba(255,255,255,0.06)'}`,
                                    opacity: pkg.is_active ? 1 : 0.6,
                                }}
                            >
                                {/* Card top */}
                                <div className="p-5 flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="text-4xl">💎</div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="font-display font-bold text-white text-lg">{pkg.diamonds.toLocaleString()}</span>
                                                <span className="text-slate-500 text-sm">Diamonds</span>
                                                {pkg.is_popular && (
                                                    <span className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: '#FFD700', color: '#050507' }}>⭐ شائع</span>
                                                )}
                                            </div>
                                            <div className="font-display font-black text-xl" style={{ color: '#FFD700' }}>
                                                {pkg.price.toLocaleString()} <span className="text-sm font-mono" style={{ color: 'rgba(255,215,0,0.5)' }}>DZD</span>
                                            </div>
                                            <div className="font-mono text-xs text-slate-600 mt-1">{pkg.label}</div>
                                        </div>
                                    </div>

                                    {/* Status badge */}
                                    <span className={`font-mono text-xs px-2 py-0.5 rounded ${pkg.is_active ? 'badge-completed' : 'badge-pending'}`}>
                                        {pkg.is_active ? '● مفعّل' : '○ معطّل'}
                                    </span>
                                </div>

                                {/* Separator */}
                                <div style={{ height: '1px', background: 'rgba(255,255,255,0.04)' }} />

                                {/* Card actions */}
                                <div className="px-5 py-3 flex items-center gap-2">
                                    {/* Edit */}
                                    <button
                                        onClick={() => openEdit(pkg)}
                                        className="flex-1 py-2 rounded font-mono text-xs transition-all"
                                        style={{ background: 'rgba(255,69,0,0.08)', border: '1px solid rgba(255,69,0,0.2)', color: '#FF6B35' }}
                                    >
                                        ✏️ تعديل
                                    </button>

                                    {/* Toggle active */}
                                    <button
                                        onClick={() => toggleActive(pkg)}
                                        className="flex-1 py-2 rounded font-mono text-xs transition-all"
                                        style={{
                                            background: pkg.is_active ? 'rgba(255,255,255,0.04)' : 'rgba(0,200,81,0.08)',
                                            border: `1px solid ${pkg.is_active ? 'rgba(255,255,255,0.08)' : 'rgba(0,200,81,0.2)'}`,
                                            color: pkg.is_active ? '#64748b' : '#00C851',
                                        }}
                                    >
                                        {pkg.is_active ? '⏸ تعطيل' : '▶ تفعيل'}
                                    </button>

                                    {/* Toggle popular */}
                                    <button
                                        onClick={() => togglePopular(pkg)}
                                        className="py-2 px-3 rounded font-mono text-xs transition-all"
                                        style={{
                                            background: pkg.is_popular ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.04)',
                                            border: `1px solid ${pkg.is_popular ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.08)'}`,
                                            color: pkg.is_popular ? '#FFD700' : '#64748b',
                                        }}
                                        title="الأكثر طلباً"
                                    >
                                        ⭐
                                    </button>

                                    {/* Delete */}
                                    <button
                                        onClick={() => handleDelete(pkg.id)}
                                        disabled={deleting === pkg.id}
                                        className="py-2 px-3 rounded font-mono text-xs transition-all disabled:opacity-40"
                                        style={{ background: 'rgba(255,0,0,0.06)', border: '1px solid rgba(255,0,0,0.15)', color: '#ff4444' }}
                                        title="حذف"
                                    >
                                        {deleting === pkg.id ? '...' : '🗑'}
                                    </button>
                                </div>

                                {/* Sort order indicator */}
                                <div className="px-5 pb-3">
                                    <span className="font-mono text-xs text-slate-700">ترتيب: #{pkg.sort_order}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Info note */}
                <div className="mt-8 rounded-lg p-4" style={{ background: 'rgba(255,215,0,0.04)', border: '1px solid rgba(255,215,0,0.1)' }}>
                    <p className="font-mono text-xs text-slate-600">
                        💡 الباقات المفعّلة تظهر تلقائياً في صفحة الطلب. الباقات المعطّلة لا تظهر للمستخدمين.
                    </p>
                </div>
            </div>
        </div>
    )
}