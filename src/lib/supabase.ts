import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type OrderStatus = 'pending' | 'completed'

export type Order = {
  id: string
  player_id: string
  email: string
  phone: string
  package: string
  price: number
  payment_method: string
  screenshot_url: string | null
  status: OrderStatus
  created_at: string
}

export const PACKAGES = [
  { id: 'pkg_110', label: '110 Diamonds', diamonds: 110, price: 200 },
  { id: 'pkg_341', label: '341 Diamonds', diamonds: 341, price: 600 },
  { id: 'pkg_572', label: '572 Diamonds', diamonds: 572, price: 1000 },
  { id: 'pkg_1166', label: '1166 Diamonds', diamonds: 1166, price: 2000 },
] as const

export type Package = typeof PACKAGES[number]

export type DBPackage = {
  id: string
  label: string
  diamonds: number
  price: number
  is_popular: boolean
  is_active: boolean
  sort_order: number
  created_at: string
}