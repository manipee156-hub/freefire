# 💎 FF Diamonds DZ — Free Fire Diamond Store for Algeria

موقع بيع ماسات Free Fire للجزائريين مع الدفع عبر BaridiMob.

---

## 📁 هيكل المشروع

```
ff-diamonds/
├── src/
│   ├── app/
│   │   ├── page.tsx              # الصفحة الرئيسية
│   │   ├── order/page.tsx        # نموذج الطلب
│   │   ├── admin/
│   │   │   ├── page.tsx          # صفحة تسجيل دخول الأدمن
│   │   │   └── dashboard/
│   │   │       └── page.tsx      # لوحة تحكم الأدمن
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client + types
│   │   └── supabase-server.ts    # Server-side client
│   └── middleware.ts             # حماية مسار /admin/dashboard
├── .env.local.example
├── package.json
├── tailwind.config.js
└── next.config.js
```

---

## 🛠 الإعداد خطوة بخطوة

### 1. تثبيت الحزم

```bash
npm install
```

---

### 2. إعداد Supabase

#### أ. إنشاء المشروع
1. روح على [supabase.com](https://supabase.com) وسجل حساب مجاني
2. أنشئ **New Project**
3. احفظ كلمة المرور واختر Region قريبة (مثلاً Frankfurt)

#### ب. إنشاء جدول Orders
في **SQL Editor** الصق هذا الكود:

```sql
-- جدول الطلبات
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  package TEXT NOT NULL,
  price INTEGER NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'BaridiMob',
  screenshot_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- السماح بإدخال طلبات جديدة (للمستخدمين)
CREATE POLICY "Allow public insert" ON orders
  FOR INSERT WITH CHECK (true);

-- السماح بقراءة للمصادقين (للأدمن)
CREATE POLICY "Allow authenticated read" ON orders
  FOR SELECT USING (auth.role() = 'authenticated');

-- السماح بتعديل الحالة للمصادقين (للأدمن)
CREATE POLICY "Allow authenticated update" ON orders
  FOR UPDATE USING (auth.role() = 'authenticated');
```

#### ج. إنشاء Storage Bucket
في **Storage → New Bucket**:
- Name: `screenshots`
- Public bucket: ✅ مفعّل

ثم في **Storage → screenshots → Policies** أضف:

```sql
-- السماح برفع الصور للجميع
CREATE POLICY "Allow public upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'screenshots');

-- السماح بقراءة الصور للجميع  
CREATE POLICY "Allow public read" ON storage.objects
  FOR SELECT USING (bucket_id = 'screenshots');
```

#### د. إنشاء حساب الأدمن
في **Authentication → Users → Add User**:
- Email: `admin@yourdomain.com`
- Password: اختر كلمة مرور قوية

---

### 3. إعداد متغيرات البيئة

انسخ الملف:
```bash
cp .env.local.example .env.local
```

عدّل `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

الـ URL والـ Key موجودين في: **Settings → API**

---

### 4. تشغيل محلياً

```bash
npm run dev
```

---

## 📄 الصفحات

| الصفحة | الرابط | الوصف |
|--------|--------|-------|
| الرئيسية | `/` | Landing page مع الباقات |
| الطلب | `/order` | نموذج الشراء |
| الأدمن | `/admin` | تسجيل دخول الأدمن |
| لوحة التحكم | `/admin/dashboard` | إدارة الطلبات |

---

## 🚀 النشر على Vercel

### الطريقة الأولى: عبر GitHub (الأسهل)

**1. ارفع المشروع على GitHub:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/ff-diamonds.git
git push -u origin main
```

**2. ربط Vercel:**
- روح [vercel.com](https://vercel.com) وسجل دخول
- اضغط **"Add New Project"**
- اختر المستودع من GitHub
- Vercel سيكتشف Next.js تلقائياً

**3. أضف المتغيرات في Vercel:**
في صفحة الإعداد، أضف:
```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
```

**4. اضغط Deploy** ✅

---

### الطريقة الثانية: عبر CLI

```bash
# ثبّت Vercel CLI
npm install -g vercel

# انشر
vercel

# أضف المتغيرات
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

# انشر للإنتاج
vercel --prod
```

---

## 🔐 الأمان

- مسار `/admin/dashboard` محمي بـ middleware يتحقق من Supabase Auth
- المستخدم غير المسجل يُحول تلقائياً إلى `/admin`
- الصور مرفوعة في Supabase Storage
- RLS مفعّل على جميع الجداول

---

## 💰 الباقات

| الماسات | السعر |
|---------|-------|
| 110 Diamonds | 200 DZD |
| 341 Diamonds | 600 DZD |
| 572 Diamonds | 1,000 DZD |
| 1,166 Diamonds | 2,000 DZD |

---

## ⚙️ تغيير رقم BaridiMob

في ملف `src/app/order/page.tsx`، السطر:
```ts
const BARIDIMOB_NUMBER = '07XXXXXXXX'
```
استبدل `07XXXXXXXX` برقمك الحقيقي.

---

## 🎨 Tech Stack

- **Next.js 14** — App Router
- **Tailwind CSS** — Gaming dark theme
- **Supabase** — Database + Auth + Storage
- **TypeScript**
- **Fonts:** Orbitron + Syne + JetBrains Mono
