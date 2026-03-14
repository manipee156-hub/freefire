import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { supabase, DBPackage } from '@/lib/supabase'

async function getPackages(): Promise<DBPackage[]> {
  const { data } = await supabase
    .from('packages')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  return data || []
}

export const revalidate = 60 // Refresh every 60 seconds

export default async function HomePage() {
  const packages = await getPackages()
  return (
    <div className="hex-bg min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 text-center overflow-hidden">
        {/* Animated orbs */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.15) 0%, transparent 70%)' }} />
        <div className="absolute top-40 right-10 w-64 h-64 rounded-full blur-3xl pointer-events-none animate-float" style={{ background: 'radial-gradient(circle, rgba(255,215,0,0.07) 0%, transparent 70%)' }} />

        <div className="relative max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-8 text-xs font-mono" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.25)', color: '#FF6B35' }}>
            🇩🇿 متوفر في الجزائر · الدفع عبر BaridiMob
          </div>

          {/* Main title */}
          <h1 className="font-display font-black leading-none mb-6">
            <span className="block text-4xl sm:text-5xl lg:text-7xl text-white tracking-tight mb-2">
              اشتري ماسات
            </span>
            <span
              className="block text-5xl sm:text-6xl lg:text-8xl tracking-tight animate-flicker"
              style={{ color: '#FF4500', textShadow: '0 0 40px rgba(255,69,0,0.5)' }}
            >
              FREE FIRE
            </span>
            <span className="block text-3xl sm:text-4xl lg:text-5xl tracking-widest mt-2" style={{ color: '#FFD700' }}>
              في الجزائر 💎
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed" style={{ fontFamily: 'Syne' }}>
            أسرع وأرخص طريقة لشراء ماسات فري فاير.
            <br />
            دفع آمن عبر <span style={{ color: '#FFD700' }}>BaridiMob</span> — تسليم فوري.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/order" className="btn-fire px-10 py-4 rounded text-base">
              💎 اشتري الآن
            </Link>
            <a href="#packages" className="font-display font-bold text-sm px-10 py-4 rounded tracking-widest uppercase transition-all hover:text-white" style={{ border: '1px solid rgba(255,69,0,0.3)', color: '#FF6B35', background: 'rgba(255,69,0,0.05)' }}>
              عرض الباقات ↓
            </a>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-10 mt-16 pt-10" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            {[
              { val: '+500', label: 'طلب مكتمل' },
              { val: '< 5 دقائق', label: 'وقت التسليم' },
              { val: '100%', label: 'آمن ومضمون' },
              { val: 'DZD', label: 'الدينار الجزائري' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className="font-display font-black text-2xl" style={{ color: '#FF4500' }}>{s.val}</div>
                <div className="text-xs text-slate-500 mt-1 font-mono">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="font-mono text-xs mb-3" style={{ color: 'rgba(255,69,0,0.5)', letterSpacing: '0.3em' }}>// الباقات المتاحة</p>
            <h2 className="font-display font-black text-4xl text-white">اختر باقتك</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {packages.map((pkg, i) => {
              return (
                <div key={pkg.id} className={`pkg-card rounded-lg p-6 text-center relative ${pkg.is_popular ? 'selected' : ''}`}>
                  {pkg.is_popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 font-mono text-xs px-3 py-0.5 rounded-full font-bold whitespace-nowrap" style={{ background: '#FFD700', color: '#050507' }}>
                      الأكثر طلباً
                    </div>
                  )}

                  {/* Diamond icon with count */}
                  <div className="relative inline-block mb-4">
                    <div className="text-5xl animate-float" style={{ animationDelay: `${i * 0.5}s` }}>💎</div>
                    <div className="absolute -bottom-1 -right-2 font-display font-black text-xs px-1.5 py-0.5 rounded" style={{ background: '#FF4500', color: 'white' }}>
                      x{pkg.diamonds}
                    </div>
                  </div>

                  <div className="font-display font-black text-2xl text-white mb-1">
                    {pkg.diamonds.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-500 mb-4 font-mono">Diamonds</div>

                  <div className="font-display font-black text-3xl mb-1" style={{ color: '#FFD700' }}>
                    {pkg.price.toLocaleString()}
                  </div>
                  <div className="font-mono text-xs mb-6" style={{ color: 'rgba(255,215,0,0.5)' }}>DZD</div>

                  <Link
                    href={`/order?package=${pkg.id}`}
                    className="btn-fire w-full block py-2.5 rounded text-sm"
                  >
                    اشتري الآن
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="font-mono text-xs mb-3" style={{ color: 'rgba(255,69,0,0.5)', letterSpacing: '0.3em' }}>// كيف يعمل</p>
            <h2 className="font-display font-black text-4xl text-white">3 خطوات بسيطة</h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { num: '01', icon: '💎', title: 'اختر باقتك', desc: 'اختر كمية الماسات المناسبة لك' },
              { num: '02', icon: '📱', title: 'ادفع عبر BaridiMob', desc: 'أرسل المبلغ وارفع صورة الدفع' },
              { num: '03', icon: '⚡', title: 'استلم فوراً', desc: 'يتم إرسال الماسات خلال دقائق' },
            ].map(step => (
              <div key={step.num} className="relative p-6 rounded-lg text-center" style={{ background: 'rgba(13,15,26,0.8)', border: '1px solid rgba(255,69,0,0.1)' }}>
                <div className="font-display font-black text-5xl mb-3" style={{ color: 'rgba(255,69,0,0.1)' }}>{step.num}</div>
                <div className="text-4xl mb-3 -mt-8">{step.icon}</div>
                <h3 className="font-display font-bold text-white text-lg mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment info banner */}
      <section className="py-12 px-4">
        <div className="max-w-2xl mx-auto rounded-xl p-6 text-center relative overflow-hidden" style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)' }}>
          <div className="absolute inset-0 diamond-shimmer pointer-events-none rounded-xl" />
          <div className="relative">
            <div className="text-3xl mb-3">📱</div>
            <h3 className="font-display font-bold text-xl mb-2" style={{ color: '#FFD700' }}>طريقة الدفع</h3>
            <p className="text-slate-300">الدفع حصرياً عبر <strong style={{ color: '#FFD700' }}>BaridiMob</strong></p>
            <p className="text-slate-500 text-sm mt-2">بعد الدفع، ارفع صورة التأكيد في نموذج الطلب</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="font-display font-black text-4xl text-white mb-4">
            جاهز تلعب؟ 🔥
          </h2>
          <p className="text-slate-500 mb-8">اشتري ماساتك الآن وابدأ اللعب</p>
          <Link href="/order" className="btn-fire inline-block px-12 py-4 rounded text-base animate-ember">
            💎 اطلب الآن
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <p className="font-mono text-xs text-slate-700">© 2025 FF Diamonds DZ — غير رسمي · ليس تابعاً لـ Garena</p>
      </footer>
    </div>
  )
}