import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://nodfpoutejkojovdsogf.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vZGZwb3V0ZWprb2pvdmRzb2dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzNzY3NDYsImV4cCI6MjA5NDk1Mjc0Nn0.qwyhi86g4om5QX4hY-XHc5qr6kXz_6TLc2uG7Fc3Pqc'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export interface Service {
  id: string
  sort_order: number
  icon: string
  title: string
  desc: string
  price: string
  unit: string
}

export interface PortfolioItem {
  id: string
  sort_order: number
  img: string
  title: string
  area: string
  time: string
  type: string
}

export interface Contact {
  id: number
  phone: string
  email: string
  address: string
  work_hours: string
  work_days: string
}

// ── Services ──
export async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('sort_order')
  if (error) throw error
  return data || []
}

export async function upsertService(s: Omit<Service, 'id'> & { id?: string }): Promise<Service> {
  const { data, error } = await supabase
    .from('services')
    .upsert(s)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteService(id: string): Promise<void> {
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}

// ── Portfolio ──
export async function fetchPortfolio(): Promise<PortfolioItem[]> {
  const { data, error } = await supabase
    .from('portfolio')
    .select('*')
    .order('sort_order')
  if (error) throw error
  return data || []
}

export async function upsertPortfolio(p: Omit<PortfolioItem, 'id'> & { id?: string }): Promise<PortfolioItem> {
  const { data, error } = await supabase
    .from('portfolio')
    .upsert(p)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deletePortfolio(id: string): Promise<void> {
  const { error } = await supabase.from('portfolio').delete().eq('id', id)
  if (error) throw error
}

// ── Contacts ──
export async function fetchContacts(): Promise<Contact> {
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .eq('id', 1)
    .single()
  if (error) throw error
  return data
}

export async function upsertContacts(c: Omit<Contact, 'id'>): Promise<Contact> {
  const { data, error } = await supabase
    .from('contacts')
    .upsert({ id: 1, ...c })
    .select()
    .single()
  if (error) throw error
  return data
}
