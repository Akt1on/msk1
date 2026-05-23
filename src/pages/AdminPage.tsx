import { useState, useEffect, useCallback, useRef, DragEvent } from 'react'
import {
  Settings, LogOut, Save, Plus, Trash2, Eye, EyeOff,
  Phone, Mail, MapPin, Clock, ChevronDown, ChevronUp,
  Image as ImageIcon, Package, Briefcase,
  CheckCircle2, AlertCircle, X, ArrowLeft, Loader2, RefreshCw,
  Upload, GripVertical, ExternalLink, Database, Zap, Globe,
} from 'lucide-react'
import {
  supabase,
  fetchServices, fetchPortfolio, fetchContacts,
  upsertService, upsertPortfolio, upsertContacts,
  deleteService, deletePortfolio,
  Service, PortfolioItem, Contact,
} from '../lib/supabase'

const ADMIN_PASSWORD = 'msk2024'

const ICON_OPTIONS = [
  { value: 'Construction', label: '🏗️ Стройка' },
  { value: 'Hammer',       label: '🔨 Молоток' },
  { value: 'Mountain',     label: '⛰️ Насыпь' },
  { value: 'Wrench',       label: '🔧 Ключ' },
  { value: 'Trees',        label: '🌳 Деревья' },
  { value: 'Square',       label: '⬜ Квадрат' },
  { value: 'SquareDashed', label: '⬛ Пунктир' },
  { value: 'ParkingSquare',label: '🅿️ Парковка' },
  { value: 'Droplets',     label: '💧 Дренаж' },
  { value: 'PaintBucket',  label: '🪣 Краска' },
  { value: 'Layers',       label: '📚 Слои' },
  { value: 'FileCheck',    label: '📋 Договор' },
  { value: 'Truck',        label: '🚛 Техника' },
  { value: 'Ruler',        label: '📏 Замер' },
  { value: 'Award',        label: '🏆 Гарантия' },
]

/* ─── Toast ─── */
function Toast({ msg, type, onClose }: { msg: string; type: 'success' | 'error'; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t) }, [onClose])
  return (
    <div className={`fixed bottom-8 right-8 z-[300] flex items-center gap-3 rounded-2xl px-6 py-4 shadow-2xl text-white text-sm font-bold animate-fade-in`}
      style={{ background: type === 'success' ? 'var(--grad)' : 'linear-gradient(135deg,#ef4444,#dc2626)' }}>
      {type === 'success' ? <CheckCircle2 className="h-5 w-5 flex-shrink-0" /> : <AlertCircle className="h-5 w-5 flex-shrink-0" />}
      {msg}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 transition-opacity"><X className="h-4 w-4" /></button>
    </div>
  )
}

/* ─── Login ─── */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      if (pw === ADMIN_PASSWORD) {
        sessionStorage.setItem('msk_admin', '1')
        onLogin()
      } else {
        setErr(true)
        setTimeout(() => setErr(false), 2000)
      }
      setLoading(false)
    }, 400)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 hero-bg">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl text-3xl font-black text-white mb-6 shadow-glow"
            style={{ background: 'var(--grad)' }}>М</div>
          <h1 className="font-display text-2xl font-black text-dark">МСК АСФАЛЬТ</h1>
          <p className="text-muted text-sm mt-1">Панель управления · Supabase</p>
        </div>
        <form onSubmit={submit} className="card rounded-3xl p-8">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">Пароль администратора</label>
          <div className="relative">
            <input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)}
              placeholder="Введите пароль"
              className={`field-input pr-11 ${err ? 'border-red-400 bg-red-50' : ''}`}
              autoFocus />
            <button type="button" onClick={() => setShow(v => !v)}
              className="absolute right-3 top-3.5 text-muted hover:text-dark transition-colors">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {err && <p className="mt-2 text-xs text-red-500 font-semibold">Неверный пароль</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center rounded-xl mt-5 disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
            {loading ? 'Проверяем...' : 'Войти в панель'}
          </button>
        </form>
        <p className="text-center text-xs text-muted mt-4">
          Демо-пароль: <code className="bg-white/80 border border-black/10 px-2 py-0.5 rounded-lg font-mono text-dark">msk2024</code>
        </p>
      </div>
    </div>
  )
}

/* ─── Photo upload via Supabase Storage ─── */
function PhotoUploader({ value, onChange, label = 'Фотография' }: {
  value: string; onChange: (url: string) => void; label?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [drag, setDrag] = useState(false)

  const upload = async (file: File) => {
    if (!file.type.startsWith('image/')) return
    setUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `portfolio/${Date.now()}.${ext}`
      const { error } = await supabase.storage.from('site-media').upload(path, file, { upsert: true })
      if (error) {
        // If storage not configured, fall back to object URL for preview
        const url = URL.createObjectURL(file)
        onChange(url)
        return
      }
      const { data: { publicUrl } } = supabase.storage.from('site-media').getPublicUrl(path)
      onChange(publicUrl)
    } finally {
      setUploading(false)
    }
  }

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) upload(f)
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer.files[0]; if (f) upload(f)
  }

  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">{label}</label>
      {/* URL input */}
      <input className="field-input mb-2" value={value} onChange={e => onChange(e.target.value)}
        placeholder="https://... или загрузите файл ниже" />
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 cursor-pointer transition-all duration-200
          ${drag ? 'border-teal bg-teal/5 scale-[1.01]' : 'border-black/15 hover:border-teal hover:bg-black/[.02]'}`}
        style={drag ? { borderColor: 'var(--c-teal)', background: 'rgba(13,184,154,0.05)' } : {}}>
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--c-teal)' }} />
        ) : value ? (
          <img src={value} alt="preview" className="h-32 w-full object-cover rounded-xl"
            onError={e => { (e.target as HTMLImageElement).src = '' }} />
        ) : (
          <>
            <Upload className="h-8 w-8 text-muted" />
            <div className="text-sm font-semibold text-muted">Перетащите фото или кликните</div>
            <div className="text-xs text-muted">JPG, PNG, WebP до 10 МБ</div>
          </>
        )}
        {value && !uploading && (
          <div className="absolute top-2 right-2 flex gap-1">
            <button onClick={e => { e.stopPropagation(); window.open(value, '_blank') }}
              className="h-7 w-7 rounded-lg bg-white/90 flex items-center justify-center shadow-sm hover:bg-white transition-colors">
              <ExternalLink className="h-3.5 w-3.5 text-dark" />
            </button>
            <button onClick={e => { e.stopPropagation(); onChange('') }}
              className="h-7 w-7 rounded-lg bg-red-50 flex items-center justify-center shadow-sm hover:bg-red-100 transition-colors">
              <X className="h-3.5 w-3.5 text-red-500" />
            </button>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      </div>
    </div>
  )
}

/* ─── Field ─── */
function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-muted mt-1">{hint}</p>}
    </div>
  )
}

/* ─── Services Tab ─── */
function ServicesTab({ services, loading, onReload, showToast }: {
  services: Service[]; loading: boolean; onReload: () => void; showToast: (m: string, t?: 'success' | 'error') => void
}) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [local, setLocal] = useState<Service[]>([])

  useEffect(() => { setLocal(services) }, [services])

  const update = (id: string, field: keyof Service, val: string | number) =>
    setLocal(prev => prev.map(s => s.id === id ? { ...s, [field]: val } : s))

  const save = async (s: Service) => {
    setSaving(s.id)
    try { await upsertService(s); showToast('✓ Услуга сохранена'); onReload() }
    catch (e: unknown) { showToast('Ошибка: ' + (e instanceof Error ? e.message : 'неизвестная'), 'error') }
    finally { setSaving(null) }
  }

  const remove = async (id: string) => {
    if (!confirm('Удалить услугу безвозвратно?')) return
    try { await deleteService(id); showToast('Услуга удалена'); onReload() }
    catch { showToast('Ошибка удаления', 'error') }
  }

  const add = async () => {
    try {
      const c = await upsertService({ sort_order: local.length + 1, icon: 'Wrench', title: 'Новая услуга', desc: '', price: '0', unit: 'м²' })
      showToast('Услуга добавлена!'); onReload(); setExpanded(c.id)
    } catch { showToast('Ошибка создания', 'error') }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display text-lg font-bold text-dark">Услуги</h3>
          <p className="text-sm text-muted">{local.length} позиций · отображаются на главной и страницах</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onReload} className="btn-ghost rounded-xl text-sm py-2.5 px-4">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={add} className="btn-primary rounded-xl text-sm py-2.5 px-5">
            <Plus className="h-4 w-4" /> Добавить
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--c-teal)' }} /></div>
      )}

      {local.map((s, idx) => (
        <div key={s.id} className="card rounded-2xl overflow-hidden transition-all duration-200">
          <button onClick={() => setExpanded(v => v === s.id ? null : s.id)}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-black/[.02] transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 flex items-center justify-center text-muted cursor-grab">
                <GripVertical className="h-4 w-4" />
              </div>
              <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: 'var(--grad)' }}>{idx + 1}</div>
              <div>
                <div className="font-semibold text-dark text-sm">{s.title || 'Без названия'}</div>
                <div className="text-xs text-muted">{s.price ? `от ${s.price} ₽/${s.unit}` : 'цена не указана'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {expanded === s.id
                ? <ChevronUp className="h-4 w-4 text-muted" />
                : <ChevronDown className="h-4 w-4 text-muted" />}
            </div>
          </button>

          {expanded === s.id && (
            <div className="border-t border-black/[.06] px-5 py-6 grid gap-4 sm:grid-cols-2 bg-black/[.01]">
              <Field label="Название услуги">
                <input className="field-input" value={s.title} onChange={e => update(s.id, 'title', e.target.value)} />
              </Field>
              <Field label="Иконка">
                <select className="field-input" value={s.icon} onChange={e => update(s.id, 'icon', e.target.value)}>
                  {ICON_OPTIONS.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                </select>
              </Field>
              <Field label="Описание" hint="Краткое описание под заголовком карточки">
                <textarea className="field-input h-auto py-3 resize-none" rows={2}
                  value={s.desc} onChange={e => update(s.id, 'desc', e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Цена (₽)">
                  <input className="field-input" value={s.price}
                    onChange={e => update(s.id, 'price', e.target.value)} placeholder="1450" />
                </Field>
                <Field label="Единица">
                  <select className="field-input" value={s.unit} onChange={e => update(s.id, 'unit', e.target.value)}>
                    {['м²', 'п.м.', 'шт.', 'м³', 'объект', 'тонна'].map(u => <option key={u}>{u}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Порядок сортировки" hint="Меньше = выше в списке">
                <input type="number" className="field-input" value={s.sort_order}
                  onChange={e => update(s.id, 'sort_order', Number(e.target.value))} />
              </Field>
              <div className="sm:col-span-2 flex items-center justify-between pt-2">
                <button onClick={() => remove(s.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" /> Удалить
                </button>
                <button onClick={() => save(s)} disabled={saving === s.id}
                  className="btn-primary rounded-xl text-sm py-2.5 px-6 disabled:opacity-60">
                  {saving === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Сохранить
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/* ─── Portfolio Tab ─── */
function PortfolioTab({ portfolio, loading, onReload, showToast }: {
  portfolio: PortfolioItem[]; loading: boolean; onReload: () => void; showToast: (m: string, t?: 'success' | 'error') => void
}) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [saving, setSaving] = useState<string | null>(null)
  const [local, setLocal] = useState<PortfolioItem[]>([])

  useEffect(() => { setLocal(portfolio) }, [portfolio])

  const update = (id: string, field: keyof PortfolioItem, val: string | number) =>
    setLocal(prev => prev.map(p => p.id === id ? { ...p, [field]: val } : p))

  const save = async (p: PortfolioItem) => {
    setSaving(p.id)
    try { await upsertPortfolio(p); showToast('✓ Объект сохранён'); onReload() }
    catch (e: unknown) { showToast('Ошибка: ' + (e instanceof Error ? e.message : 'неизвестная'), 'error') }
    finally { setSaving(null) }
  }

  const remove = async (id: string) => {
    if (!confirm('Удалить объект из портфолио?')) return
    try { await deletePortfolio(id); showToast('Объект удалён'); onReload() }
    catch { showToast('Ошибка удаления', 'error') }
  }

  const add = async () => {
    try {
      const c = await upsertPortfolio({ sort_order: local.length + 1, img: '', title: 'Новый объект', area: '', time: '', type: '' })
      showToast('Объект добавлен!'); onReload(); setExpanded(c.id)
    } catch { showToast('Ошибка создания', 'error') }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display text-lg font-bold text-dark">Портфолио</h3>
          <p className="text-sm text-muted">{local.length} объектов · фото, описание, площадь, срок</p>
        </div>
        <div className="flex gap-2">
          <button onClick={onReload} className="btn-ghost rounded-xl text-sm py-2.5 px-4">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={add} className="btn-primary rounded-xl text-sm py-2.5 px-5">
            <Plus className="h-4 w-4" /> Добавить объект
          </button>
        </div>
      </div>

      {loading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--c-teal)' }} /></div>}

      {local.map((p, idx) => (
        <div key={p.id} className="card rounded-2xl overflow-hidden">
          <button onClick={() => setExpanded(v => v === p.id ? null : p.id)}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-black/[.02] transition-colors">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 flex items-center justify-center text-muted">
                <GripVertical className="h-4 w-4" />
              </div>
              {p.img
                ? <img src={p.img} alt={p.title} className="h-12 w-16 rounded-xl object-cover flex-shrink-0"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                : <div className="h-12 w-16 rounded-xl bg-black/[.04] flex items-center justify-center flex-shrink-0">
                    <ImageIcon className="h-5 w-5 text-muted" />
                  </div>
              }
              <div>
                <div className="font-semibold text-dark text-sm">{p.title || 'Без названия'}</div>
                <div className="text-xs text-muted">{p.type || '—'} {p.area ? `· ${p.area}` : ''}</div>
              </div>
            </div>
            {expanded === p.id ? <ChevronUp className="h-4 w-4 text-muted" /> : <ChevronDown className="h-4 w-4 text-muted" />}
          </button>

          {expanded === p.id && (
            <div className="border-t border-black/[.06] px-5 py-6 grid gap-5 sm:grid-cols-2 bg-black/[.01]">
              <PhotoUploader value={p.img} onChange={url => update(p.id, 'img', url)} label="Фото объекта" />
              <div className="grid gap-4">
                <Field label="Название объекта">
                  <input className="field-input" value={p.title} onChange={e => update(p.id, 'title', e.target.value)} placeholder="Парковка ТЦ" />
                </Field>
                <Field label="Тип работ">
                  <input className="field-input" value={p.type} onChange={e => update(p.id, 'type', e.target.value)} placeholder="Асфальт + разметка" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Площадь">
                    <input className="field-input" value={p.area} onChange={e => update(p.id, 'area', e.target.value)} placeholder="4 200 м²" />
                  </Field>
                  <Field label="Срок выполнения">
                    <input className="field-input" value={p.time} onChange={e => update(p.id, 'time', e.target.value)} placeholder="9 дней" />
                  </Field>
                </div>
                <Field label="Порядок">
                  <input type="number" className="field-input" value={p.sort_order}
                    onChange={e => update(p.id, 'sort_order', Number(e.target.value))} />
                </Field>
              </div>
              <div className="sm:col-span-2 flex items-center justify-between pt-2">
                <button onClick={() => remove(p.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" /> Удалить
                </button>
                <button onClick={() => save(p)} disabled={saving === p.id}
                  className="btn-primary rounded-xl text-sm py-2.5 px-6 disabled:opacity-60">
                  {saving === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Сохранить
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/* ─── Contacts Tab ─── */
function ContactsTab({ contacts, loading, onReload, showToast }: {
  contacts: Contact | null; loading: boolean; onReload: () => void; showToast: (m: string, t?: 'success' | 'error') => void
}) {
  const [local, setLocal] = useState<Contact>({ id: 1, phone: '', email: '', address: '', work_hours: '', work_days: '' })
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (contacts) setLocal(contacts) }, [contacts])

  const update = (field: keyof Contact, val: string) => setLocal(prev => ({ ...prev, [field]: val }))

  const save = async () => {
    setSaving(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, ...rest } = local
      await upsertContacts(rest); showToast('✓ Контакты сохранены'); onReload()
    } catch (e: unknown) { showToast('Ошибка: ' + (e instanceof Error ? e.message : 'неизвестная'), 'error') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--c-teal)' }} /></div>

  return (
    <div>
      <div className="mb-6">
        <h3 className="font-display text-lg font-bold text-dark">Контакты</h3>
        <p className="text-sm text-muted">Отображаются в шапке, футере и секции «Контакты» сайта</p>
      </div>

      <div className="card rounded-2xl p-6 grid gap-5 sm:grid-cols-2">
        <Field label="Телефон" hint="Отображается в шапке, кнопке звонка и разделе контактов">
          <div className="relative">
            <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
            <input className="field-input pl-10" value={local.phone}
              onChange={e => update('phone', e.target.value)} placeholder="+7 (495) 000-00-00" />
          </div>
        </Field>
        <Field label="Email" hint="Используется в разделе контактов">
          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
            <input className="field-input pl-10" value={local.email}
              onChange={e => update('email', e.target.value)} placeholder="info@mskasfalt.ru" />
          </div>
        </Field>
        <Field label="Регион работ" hint="Например: г. Москва и Московская область">
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
            <input className="field-input pl-10" value={local.address}
              onChange={e => update('address', e.target.value)} placeholder="г. Москва и МО" />
          </div>
        </Field>
        <Field label="Время работы" hint="Например: 8:00 – 21:00">
          <div className="relative">
            <Clock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
            <input className="field-input pl-10" value={local.work_hours}
              onChange={e => update('work_hours', e.target.value)} placeholder="8:00 – 21:00" />
          </div>
        </Field>
        <Field label="Рабочие дни" hint="Например: Пн–Сб">
          <input className="field-input" value={local.work_days}
            onChange={e => update('work_days', e.target.value)} placeholder="Пн–Сб" />
        </Field>

        {/* Live preview */}
        <div className="sm:col-span-2 rounded-2xl p-5 border border-black/[.06]" style={{ background: 'var(--c-dark)' }}>
          <div className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'rgba(255,255,255,0.4)' }}>Предпросмотр (как видит посетитель)</div>
          <div className="grid gap-3 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>
            {local.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" style={{ color: 'var(--c-teal)' }} />{local.phone}</div>}
            {local.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4" style={{ color: 'var(--c-teal)' }} />{local.email}</div>}
            {local.address && <div className="flex items-center gap-2"><MapPin className="h-4 w-4" style={{ color: 'var(--c-teal)' }} />{local.address}</div>}
            {(local.work_days || local.work_hours) && <div className="flex items-center gap-2"><Clock className="h-4 w-4" style={{ color: 'var(--c-teal)' }} />{local.work_days}: {local.work_hours}</div>}
          </div>
        </div>

        <div className="sm:col-span-2 flex items-center justify-between">
          <button onClick={onReload} className="btn-ghost rounded-xl text-sm py-2.5 px-4">
            <RefreshCw className="h-4 w-4" /> Обновить
          </button>
          <button onClick={save} disabled={saving} className="btn-primary rounded-xl text-sm py-2.5 px-6 disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Сохранить контакты
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Main Admin ─── */
type Tab = 'services' | 'portfolio' | 'contacts'

export default function AdminPage() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('msk_admin') === '1')
  const [tab, setTab] = useState<Tab>('services')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [services, setServices]   = useState<Service[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [contacts, setContacts]   = useState<Contact | null>(null)
  const [loadingSvc, setLoadingSvc]   = useState(true)
  const [loadingPort, setLoadingPort] = useState(true)
  const [loadingCon, setLoadingCon]   = useState(true)

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => setToast({ msg, type }), [])

  const loadSvc  = useCallback(async () => { setLoadingSvc(true);  try { setServices(await fetchServices()) }  catch { showToast('Ошибка загрузки услуг', 'error') }  finally { setLoadingSvc(false) } },  [showToast])
  const loadPort = useCallback(async () => { setLoadingPort(true); try { setPortfolio(await fetchPortfolio()) } catch { showToast('Ошибка загрузки портфолио', 'error') } finally { setLoadingPort(false) } }, [showToast])
  const loadCon  = useCallback(async () => { setLoadingCon(true);  try { setContacts(await fetchContacts()) }  catch { showToast('Ошибка загрузки контактов', 'error') } finally { setLoadingCon(false) } },  [showToast])

  useEffect(() => { if (authed) { loadSvc(); loadPort(); loadCon() } }, [authed, loadSvc, loadPort, loadCon])

  const logout = () => { sessionStorage.removeItem('msk_admin'); setAuthed(false); supabase.auth.signOut() }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />

  const TABS: { id: Tab; label: string; icon: typeof Package; count?: number }[] = [
    { id: 'services',  label: 'Услуги',     icon: Package,  count: services.length },
    { id: 'portfolio', label: 'Портфолио',  icon: ImageIcon, count: portfolio.length },
    { id: 'contacts',  label: 'Контакты',   icon: Briefcase },
  ]

  return (
    <div className="min-h-screen" style={{ background: '#F0FAF3' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 card border-b border-black/[.06] shadow-sm">
        <div className="wrap mx-auto flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-display font-black text-sm"
              style={{ background: 'var(--grad)' }}>М</div>
            <div>
              <div className="font-display text-sm font-bold text-dark">МСК АСФАЛЬТ</div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted uppercase tracking-wider">
                <Settings className="h-3 w-3" /> Панель управления
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="hidden md:flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
            style={{ background: 'rgba(13,184,154,0.08)', border: '1px solid rgba(13,184,154,0.2)', color: 'var(--c-teal)' }}>
            <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: 'var(--c-teal)' }} />
            <Database className="h-3.5 w-3.5" />
            Supabase · nodfpoutejkojovdsogf
          </div>

          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener"
              className="btn-ghost rounded-xl text-sm py-2 px-4">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">Сайт</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            <button onClick={logout}
              className="h-10 w-10 rounded-xl border border-black/[.08] bg-white/60 flex items-center justify-center text-muted hover:border-red-300 hover:text-red-500 transition-all">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="wrap mx-auto py-8">
        {/* Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all whitespace-nowrap flex-shrink-0 ${tab === t.id ? 'text-white shadow-sm' : 'card text-muted hover:text-dark'}`}
              style={tab === t.id ? { background: 'var(--grad)' } : {}}>
              <t.icon className="h-4 w-4" />
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded-lg px-2 py-0.5 text-xs font-black ${tab === t.id ? 'bg-white/20 text-white' : 'bg-black/[.06] text-muted'}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'services'  && <ServicesTab  services={services}   loading={loadingSvc}  onReload={loadSvc}  showToast={showToast} />}
        {tab === 'portfolio' && <PortfolioTab portfolio={portfolio} loading={loadingPort} onReload={loadPort} showToast={showToast} />}
        {tab === 'contacts'  && <ContactsTab  contacts={contacts}   loading={loadingCon}  onReload={loadCon}  showToast={showToast} />}
      </main>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
