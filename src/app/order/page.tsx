'use client'
import { useState, useRef, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { supabase, DBPackage } from '@/lib/supabase'

const BARIDIMOB_NUMBER = '00799999004266531723'

function OrderFormContent() {
  const searchParams = useSearchParams()
  const preselectedPkg = searchParams.get('package')

  const [packages, setPackages] = useState<DBPackage[]>([])
  const [pkgsLoading, setPkgsLoading] = useState(true)
  const [selectedPkg, setSelectedPkg] = useState(preselectedPkg || '')
  const [playerId, setPlayerId] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [copied, setCopied] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Load packages from Supabase
  useEffect(() => {
    supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        setPackages(data || [])
        // Auto-select if preselected matches an id
        if (preselectedPkg && data?.find((p: DBPackage) => p.id === preselectedPkg)) {
          setSelectedPkg(preselectedPkg)
        }
        setPkgsLoading(false)
      })
  }, [])

  const pkg = packages.find(p => p.id === selectedPkg)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('الملف يجب أن يكون صورة (JPG, PNG, ...)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('حجم الصورة يجب أن يكون أقل من 5MB')
      return
    }
    setError('')
    setScreenshot(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('الملف يجب أن يكون صورة'); return }
    setScreenshot(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function copyNumber() {
    await navigator.clipboard.writeText(BARIDIMOB_NUMBER)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedPkg) return setError('يرجى اختيار الباقة')
    if (!playerId.trim()) return setError('يرجى إدخال Player ID')
    if (!email.trim()) return setError('يرجى إدخال البريد الإلكتروني')
    if (!phone.trim()) return setError('يرجى إدخال رقم الهاتف')
    if (!screenshot) return setError('يرجى رفع صورة الدفع')

    setError('')
    setLoading(true)

    try {
      // 1. Upload screenshot
      const fileExt = screenshot.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`
      const { error: uploadError, data: uploadData } = await supabase.storage
        .from('screenshots')
        .upload(fileName, screenshot, { contentType: screenshot.type })

      if (uploadError) throw new Error(`فشل رفع الصورة: ${uploadError.message}`)

      const { data: { publicUrl } } = supabase.storage
        .from('screenshots')
        .getPublicUrl(fileName)

      // 2. Insert order
      const { data, error: insertError } = await supabase
        .from('orders')
        .insert([{
          player_id: playerId.trim(),
          email: email.trim(),
          phone: phone.trim(),
          package: pkg!.label,
          price: pkg!.price,
          payment_method: 'BaridiMob',
          screenshot_url: publicUrl,
          status: 'pending',
        }])
        .select()
        .single()

      if (insertError) throw new Error(`فشل حفظ الطلب: ${insertError.message}`)

      setOrderId(data.id)
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع')
    } finally {
      setLoading(false)
    }
  }

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen hex-bg flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full text-center">
          <div className="relative inline-block mb-8">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto animate-glow-pulse" style={{ background: 'rgba(255,215,0,0.1)', border: '2px solid #FFD700' }}>
              <span className="text-4xl">✅</span>
            </div>
          </div>
          <h2 className="font-display font-black text-3xl text-white mb-2">تم استلام طلبك!</h2>
          <p className="text-slate-400 mb-6">سيتم تسليم الماسات خلال دقائق بعد التحقق من الدفع.</p>

          <div className="rounded-lg p-4 mb-6 text-left space-y-3" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,69,0,0.2)' }}>
            <div className="font-mono text-xs" style={{ color: 'rgba(255,69,0,0.6)', letterSpacing: '0.2em' }}>// تفاصيل الطلب</div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">رقم الطلب</span>
              <span className="font-mono text-xs" style={{ color: '#FF6B35' }}>{orderId.slice(0, 8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">الباقة</span>
              <span className="text-white font-bold">{pkg?.label}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">السعر</span>
              <span className="font-display font-bold" style={{ color: '#FFD700' }}>{pkg?.price.toLocaleString()} DZD</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">الحالة</span>
              <span className="font-mono text-xs badge-pending px-2 py-0.5 rounded">PENDING</span>
            </div>
          </div>

          <Link href="/" className="btn-fire inline-block px-8 py-3 rounded">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="hex-bg min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="font-mono text-xs mb-3" style={{ color: 'rgba(255,69,0,0.5)', letterSpacing: '0.3em' }}>// نموذج الطلب</p>
          <h1 className="font-display font-black text-4xl text-white">
            اشتري <span style={{ color: '#FF4500' }}>ماساتك</span> 💎
          </h1>
          <p className="text-slate-500 mt-2 text-sm">أكمل النموذج وارفع صورة الدفع</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Package selection */}
          <div className="rounded-lg p-5" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,69,0,0.12)' }}>
            <label className="block font-mono text-xs mb-4" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em' }}>
              // 1. اختر الباقة
            </label>
            {pkgsLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(255,69,0,0.2)', borderTopColor: '#FF4500' }} />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {packages.map(p => (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => setSelectedPkg(p.id)}
                    className={`pkg-card rounded-lg p-4 text-center relative ${selectedPkg === p.id ? 'selected' : ''}`}
                  >
                    {p.is_popular && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 font-mono text-xs px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: '#FFD700', color: '#050507' }}>
                        ⭐ شائع
                      </span>
                    )}
                    <div className="text-2xl mb-1">💎</div>
                    <div className="font-display font-bold text-white text-sm">{p.diamonds.toLocaleString()}</div>
                    <div className="font-mono text-xs text-slate-500">Diamonds</div>
                    <div className="font-display font-bold mt-2 text-base" style={{ color: '#FFD700' }}>{p.price.toLocaleString()} DZD</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Player info */}
          <div className="rounded-lg p-5 space-y-4" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,69,0,0.12)' }}>
            <label className="block font-mono text-xs" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em' }}>
              // 2. معلوماتك
            </label>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-mono">Player ID *</label>
              <input
                type="text"
                value={playerId}
                onChange={e => setPlayerId(e.target.value)}
                placeholder="أدخل Player ID الخاص بك"
                className="neon-input w-full rounded px-4 py-3 text-sm font-mono"
                required
              />
              <p className="text-xs text-slate-600 mt-1">Profile → اذهب إلى الملف الشخصي في اللعبة</p>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-mono">البريد الإلكتروني *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="neon-input w-full rounded px-4 py-3 text-sm font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-mono">رقم الهاتف *</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="0xxxxxxxxx"
                className="neon-input w-full rounded px-4 py-3 text-sm font-mono"
                required
              />
            </div>
          </div>

          {/* Payment instructions */}
          <div className="rounded-lg p-5" style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)' }}>
            <label className="block font-mono text-xs mb-4" style={{ color: 'rgba(255,215,0,0.5)', letterSpacing: '0.2em' }}>
              // 3. طريقة الدفع
            </label>

            <div className="flex items-center justify-between mb-4 p-3 rounded" style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.15)' }}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">📱</span>
                <div>
                  <div className="font-display font-bold text-white text-sm">BaridiMob</div>
                  <div className="font-mono text-xs text-slate-400">الدفع الإلكتروني</div>
                </div>
              </div>
              <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#FF4500' }}>
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            </div>

            <div className="rounded p-4 text-center" style={{ background: 'rgba(13,15,26,0.9)', border: '1px dashed rgba(255,215,0,0.3)' }}>
              <p className="text-slate-400 text-sm mb-2">أرسل المبلغ عبر BaridiMob إلى:</p>
              <div className="flex items-center justify-center gap-3">
                <span className="font-display font-black text-2xl" style={{ color: '#FFD700' }}>{BARIDIMOB_NUMBER}</span>
                <button
                  type="button"
                  onClick={copyNumber}
                  className="text-xs px-3 py-1 rounded transition-all"
                  style={{
                    background: copied ? 'rgba(0,255,100,0.1)' : 'rgba(255,215,0,0.1)',
                    border: `1px solid ${copied ? 'rgba(0,255,100,0.3)' : 'rgba(255,215,0,0.3)'}`,
                    color: copied ? '#00FF64' : '#FFD700'
                  }}
                >
                  {copied ? '✓ تم النسخ' : 'نسخ'}
                </button>
              </div>
              {pkg && (
                <p className="text-xs text-slate-500 mt-2 font-mono">
                  المبلغ: <span style={{ color: '#FFD700' }}>{pkg.price.toLocaleString()} DZD</span>
                </p>
              )}
            </div>
          </div>

          {/* Screenshot upload */}
          <div className="rounded-lg p-5" style={{ background: 'rgba(13,15,26,0.9)', border: '1px solid rgba(255,69,0,0.12)' }}>
            <label className="block font-mono text-xs mb-4" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em' }}>
              // 4. صورة الدفع
            </label>

            <div
              className={`upload-zone rounded-lg p-8 text-center cursor-pointer ${screenshot ? 'has-file' : ''}`}
              onClick={() => fileRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
            >
              {previewUrl ? (
                <div>
                  <img src={previewUrl} alt="Payment screenshot" className="max-h-48 mx-auto rounded mb-3 object-contain" />
                  <p className="text-xs font-mono" style={{ color: '#FFD700' }}>✓ {screenshot?.name}</p>
                  <p className="text-xs text-slate-500 mt-1">انقر لتغيير الصورة</p>
                </div>
              ) : (
                <div>
                  <div className="text-4xl mb-3">📸</div>
                  <p className="font-display font-bold text-white text-sm mb-1">ارفع صورة الدفع</p>
                  <p className="text-xs text-slate-500">اسحب الصورة هنا أو انقر للاختيار</p>
                  <p className="text-xs text-slate-600 mt-2">JPG, PNG — حجم أقصى 5MB</p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded p-3 font-mono text-sm" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.3)', color: '#FF6B35' }}>
              ⚠ {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-fire w-full py-4 rounded text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                جاري الإرسال...
              </span>
            ) : '💎 تأكيد الطلب'}
          </button>

          <p className="text-center text-xs text-slate-600">
            بالنقر على "تأكيد الطلب" أنت توافق على شروط الخدمة
          </p>
        </form>
      </div>
    </div>
  )
}

export default function OrderPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={
        <div className="min-h-screen hex-bg flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-flame/30 border-t-flame animate-spin" />
        </div>
      }>
        <OrderFormContent />
      </Suspense>
    </>
  )
}