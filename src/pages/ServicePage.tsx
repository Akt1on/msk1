import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Phone, ArrowRight, CheckCircle2, ChevronRight, Plus, Star,
  MapPin, Clock, ShieldCheck, Loader2, Send, Home,
} from 'lucide-react'
import Header from '../components/Header'
import { fetchContacts, Contact } from '../lib/supabase'
import { SERVICE_PAGES, ASPHALT_SERVICES, TILE_SERVICES } from '../data/servicePages'
import heroImg from '../assets/hero-asphalt.jpg'

interface Props { slug: string }

export default function ServicePage({ slug }: Props) {
  const [contacts, setContacts] = useState<Contact | null>(null)
  const [faqOpen, setFaqOpen]   = useState<number | null>(null)
  const [form, setForm]         = useState({ name: '', phone: '', comment: '' })
  const [sent, setSent]         = useState(false)
  const [busy, setBusy]         = useState(false)

  const page = SERVICE_PAGES[slug]

  useEffect(() => {
    fetchContacts().then(setContacts).catch(() => {})
  }, [])

  // Inject SEO meta tags dynamically
  useEffect(() => {
    if (!page) return
    document.title = page.title
    const setMeta = (name: string, content: string, prop = false) => {
      const sel = prop ? `meta[property="${name}"]` : `meta[name="${name}"]`
      let el = document.querySelector(sel) as HTMLMetaElement | null
      if (!el) { el = document.createElement('meta'); prop ? el.setAttribute('property', name) : el.setAttribute('name', name); document.head.appendChild(el) }
      el.setAttribute('content', content)
    }
    setMeta('description', page.metaDesc)
    setMeta('keywords', page.keywords)
    setMeta('og:title', page.title, true)
    setMeta('og:description', page.metaDesc, true)
    setMeta('og:url', page.canonical, true)
    let canon = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canon) { canon = document.createElement('link'); canon.setAttribute('rel', 'canonical'); document.head.appendChild(canon) }
    canon.setAttribute('href', page.canonical)

    // JSON-LD for service page
    const existing = document.getElementById('service-jsonld')
    if (existing) existing.remove()
    const script = document.createElement('script')
    script.id = 'service-jsonld'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": page.heroTitle,
      "description": page.metaDesc,
      "provider": { "@type": "LocalBusiness", "name": "МСК АСФАЛЬТ", "url": "https://mskasfalt.ru" },
      "areaServed": ["Москва", "Московская область"],
      "offers": page.prices.map(p => ({
        "@type": "Offer",
        "name": p.name,
        "description": p.desc,
        "price": p.price.replace(/\s/g, '').replace('+', ''),
        "priceCurrency": "RUB"
      }))
    })
    document.head.appendChild(script)

    return () => { document.getElementById('service-jsonld')?.remove() }
  }, [page])

  const tel = contacts ? 'tel:' + contacts.phone.replace(/\D/g,'').replace(/^8/,'+7') : 'tel:+74951234567'
  const phone = contacts?.phone || '+7 (495) 123-45-67'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone) return
    setBusy(true)
    setTimeout(() => { setSent(true); setBusy(false) }, 900)
  }

  if (!page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="font-display text-6xl font-black t-grad mb-4">404</div>
          <p className="text-muted mb-6">Страница не найдена</p>
          <Link to="/" className="btn-primary inline-flex rounded-xl">На главную</Link>
        </div>
      </div>
    )
  }

  const relatedServices = page.category === 'asphalt'
    ? ASPHALT_SERVICES.filter(s => s.slug !== slug).slice(0, 4)
    : TILE_SERVICES.filter(s => s.slug !== slug).slice(0, 3)

  return (
    <div className="min-h-screen" style={{ background: '#F0FAF3' }}>
      <Header phone={phone} />

      {/* ── BREADCRUMB ── */}
      <div className="wrap mx-auto py-4">
        <nav aria-label="Хлебные крошки" className="flex items-center gap-2 text-xs text-muted">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-dark transition-colors">
            <Home className="h-3 w-3" /> Главная
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-dark font-medium">{page.breadcrumb}</span>
        </nav>
      </div>

      {/* ── HERO ── */}
      <section className="relative overflow-hidden hero-bg noise-overlay">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full opacity-25 blur-[100px]"
          style={{ background: 'radial-gradient(circle,rgba(13,184,154,0.7),transparent 70%)' }} />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-[350px] w-[350px] rounded-full opacity-20 blur-[80px]"
          style={{ background: 'radial-gradient(circle,rgba(26,158,52,0.7),transparent 70%)' }} />

        <div className="wrap mx-auto grid items-center gap-12 py-16 lg:grid-cols-[1fr_400px] lg:py-24">
          <div>
            <div className="pill mb-5">
              {page.category === 'asphalt' ? 'Асфальтирование' : 'Укладка покрытий'} · Москва и МО
            </div>
            <h1 className="font-display text-4xl font-black text-dark sm:text-5xl md:text-6xl">
              {page.heroTitle}
              <span className="block t-grad mt-1">в Москве и МО</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted max-w-lg">{page.heroSubtitle}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#order" className="btn-primary">
                Бесплатная смета <ArrowRight className="h-4 w-4" />
              </a>
              <a href={tel} className="btn-ghost">
                <Phone className="h-4 w-4" style={{ color: 'var(--c-green)' }} /> {phone}
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {[
                { icon: '⚡', text: page.heroBadge },
                { icon: '✓', text: 'Бесплатный выезд инженера' },
                { icon: '✓', text: 'Гарантия 5 лет' },
              ].map(b => (
                <span key={b.text} className="inline-flex items-center gap-1.5 rounded-lg bg-white/60 backdrop-blur border border-white/80 px-3 py-1.5 text-sm font-medium text-dark">
                  <span style={{ color: 'var(--c-green)' }} className="font-bold">{b.icon}</span>
                  {b.text}
                </span>
              ))}
            </div>
          </div>

          {/* Price card */}
          <div className="card rounded-2xl p-8 shadow-lg">
            <div className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Цена от</div>
            <div className="font-display text-5xl font-black t-grad leading-none">
              {page.heroPrice} ₽
            </div>
            <div className="text-sm text-muted mt-1">за {page.heroPriceUnit} с материалом</div>

            <div className="h-px my-6" style={{ background: 'rgba(0,0,0,0.06)' }} />

            <div className="space-y-3 mb-6">
              {[
                'Собственная техника — 31 единица',
                'Материалы по ГОСТ с сертификатами',
                'Договор с фиксированной ценой',
                'Гарантия на работы 5 лет',
                'Бесплатный выезд инженера',
              ].map(t => (
                <div key={t} className="flex items-center gap-2.5 text-sm text-dark">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--c-teal)' }} />
                  {t}
                </div>
              ))}
            </div>

            <a href="#order" className="btn-primary w-full justify-center rounded-xl">
              Получить расчёт бесплатно
            </a>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>Рейтинг 4.9 · 247 отзывов</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="py-20 md:py-28">
        <div className="wrap mx-auto">
          <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
            <div>
              <div className="pill mb-5">О работах</div>
              <h2 className="font-display text-3xl font-black text-dark md:text-4xl mb-8">
                {page.heroTitle}: <span className="t-grad">всё что нужно знать</span>
              </h2>
              <div className="space-y-5">
                {page.about.map((p, i) => (
                  <p key={i} className="text-base leading-relaxed text-muted">{p}</p>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="overflow-hidden rounded-2xl shadow-md">
                <img src={heroImg} alt={`${page.heroTitle} в Москве — МСК АСФАЛЬТ`}
                  className="w-full aspect-[4/3] object-cover"
                  width={800} height={600} loading="lazy" />
              </div>
              <div className="absolute -bottom-4 -left-4 card rounded-2xl p-5 shadow-md max-w-[220px]">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="h-5 w-5" style={{ color: 'var(--c-teal)' }} />
                  <span className="font-bold text-sm text-dark">Гарантия 5 лет</span>
                </div>
                <p className="text-xs text-muted">Закреплена договором. Устраним дефекты за свой счёт.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OBJECTS ── */}
      <section className="py-20 md:py-28" style={{ background: 'rgba(13,31,18,0.03)' }}>
        <div className="wrap mx-auto">
          <div className="pill mb-5">Объекты</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-4xl mb-3">
            Где выполняем <span className="t-grad">{page.heroTitle.toLowerCase()}</span>
          </h2>
          <p className="text-muted max-w-xl mb-12">Работаем на объектах любого типа и размера по Москве и всей Московской области.</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.objects.map((obj, i) => (
              <div key={i} className="card rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group">
                <div className="text-3xl mb-4">{obj.icon}</div>
                <h3 className="font-display text-base font-bold text-dark mb-2">{obj.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{obj.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECHNOLOGY ── */}
      <section className="py-20 md:py-28">
        <div className="wrap mx-auto">
          <div className="pill mb-5">Технология</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-4xl mb-3">
            Как мы работаем — <span className="t-grad">пошагово</span>
          </h2>
          <p className="text-muted max-w-xl mb-14">Каждый этап контролирует прораб. Отступлений от технологии — нет.</p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {page.tech.map((t, i) => (
              <div key={i} className="card rounded-2xl p-7 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                <div className="pointer-events-none absolute -right-4 -top-4 font-display text-7xl font-black opacity-[0.04] select-none">{t.step}</div>
                <div className="font-display text-4xl font-black t-grad mb-4">{t.step}</div>
                <h3 className="font-display text-base font-bold text-dark mb-2">{t.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICES ── */}
      <section id="prices" className="py-20 md:py-28" style={{ background: 'rgba(13,31,18,0.03)' }}>
        <div className="wrap mx-auto">
          <div className="pill mb-5">Прайс-лист</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-4xl mb-3">
            Цены на <span className="t-grad">{page.heroTitle.toLowerCase()}</span>
          </h2>
          <p className="text-muted max-w-xl mb-10">Цены актуальны на 2025 год. Точную стоимость рассчитаем после бесплатного выезда инженера.</p>

          <div className="card rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ background: 'var(--c-dark)' }}>
                    <th className="text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/60">Вид работ</th>
                    <th className="text-right px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/60">Цена</th>
                    <th className="text-right px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/60">Ед.</th>
                    <th className="hidden sm:table-cell text-left px-6 py-4 text-xs font-bold uppercase tracking-wider text-white/60">Что входит</th>
                  </tr>
                </thead>
                <tbody>
                  {page.prices.map((p, i) => (
                    <tr key={i}
                      className={`border-b border-black/[.05] hover:bg-black/[.02] transition-colors ${i === page.prices.length - 1 ? 'border-0' : ''}`}>
                      <td className="px-6 py-4 font-semibold text-dark text-sm">{p.name}</td>
                      <td className="px-6 py-4 text-right font-black text-base" style={{ color: 'var(--c-green)' }}>
                        {p.price.startsWith('+') ? p.price : `от ${p.price} ₽`}
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-muted whitespace-nowrap">{p.unit}</td>
                      <td className="hidden sm:table-cell px-6 py-4 text-sm text-muted">{p.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-black/[.06]" style={{ background: 'rgba(13,184,154,0.04)' }}>
              <p className="text-xs text-muted">* Цены ориентировочные. НДС включён. Точная стоимость — после выезда инженера и замера объекта. Минимальный заказ — от 50 м².</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: '📋', title: 'Смета за 24 часа', desc: 'После выезда инженера готовим подробную смету с разбивкой по позициям' },
              { icon: '📝', title: 'Фиксированная цена', desc: 'Цена из сметы не меняется в процессе работ без вашего согласия' },
              { icon: '💳', title: 'Безналичный расчёт', desc: 'Работаем с юридическими и физическими лицами, принимаем карты и перевод' },
            ].map(c => (
              <div key={c.title} className="card rounded-2xl p-5">
                <div className="text-2xl mb-3">{c.icon}</div>
                <div className="font-bold text-dark text-sm mb-1">{c.title}</div>
                <div className="text-xs text-muted leading-relaxed">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 md:py-28">
        <div className="wrap mx-auto">
          <div className="pill mb-5">FAQ</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-4xl mb-3">
            Вопросы о <span className="t-grad">{page.heroTitle.toLowerCase()}</span>
          </h2>
          <p className="text-muted max-w-xl mb-12">Собрали ответы на вопросы, которые задают 90% клиентов перед заказом.</p>

          <div className="max-w-3xl space-y-3">
            {page.faq.map((f, i) => (
              <div key={i} className="card rounded-2xl overflow-hidden">
                <button onClick={() => setFaqOpen(o => o === i ? null : i)}
                  className="w-full flex items-start justify-between gap-4 px-6 py-5 text-left">
                  <span className="font-semibold text-dark text-[15px] leading-snug">{f.q}</span>
                  <div className={`h-7 w-7 rounded-lg flex-shrink-0 flex items-center justify-center transition-all duration-300 ${faqOpen === i ? 'rotate-45' : ''}`}
                    style={{ background: faqOpen === i ? 'var(--grad)' : 'rgba(0,0,0,0.06)' }}>
                    <Plus className="h-3.5 w-3.5" style={{ color: faqOpen === i ? 'white' : '#5A7363' }} />
                  </div>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${faqOpen === i ? 'max-h-64' : 'max-h-0'}`}>
                  <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RELATED SERVICES ── */}
      <section className="py-16 md:py-24" style={{ background: 'rgba(13,31,18,0.03)' }}>
        <div className="wrap mx-auto">
          <h2 className="font-display text-2xl font-black text-dark mb-8">
            Другие наши услуги
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedServices.map(s => (
              <Link key={s.slug} to={`/${s.slug}`}
                className="card rounded-2xl p-5 hover:-translate-y-1 transition-all duration-300 group">
                <div className="font-display text-sm font-bold text-dark mb-2 group-hover:text-teal-dark transition-colors"
                  style={{ '--tw-text-opacity': '1' } as React.CSSProperties}>
                  {s.heroTitle}
                </div>
                <div className="text-xs text-muted mb-3">{s.heroBadge}</div>
                <div className="text-sm font-black" style={{ color: 'var(--c-green)' }}>
                  от {s.heroPrice} ₽/{s.heroPriceUnit}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── ORDER FORM ── */}
      <section id="order" className="py-20 md:py-28">
        <div className="wrap mx-auto">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            {/* Left */}
            <div>
              <div className="pill mb-5">Оставьте заявку</div>
              <h2 className="font-display text-3xl font-black text-dark md:text-4xl">
                Рассчитаем стоимость <span className="t-grad">бесплатно</span>
              </h2>
              <p className="mt-5 text-lg text-muted">
                Инженер выедет на объект в течение 24 часов, сделает замер и подготовит смету — без оплаты.
              </p>
              <div className="mt-8 space-y-4">
                {contacts && (
                  <>
                    <a href={tel} className="flex items-center gap-4 group">
                      <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-white flex-shrink-0" style={{ background: 'var(--grad)' }}>
                        <Phone className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-xs text-muted uppercase tracking-wider font-semibold">Позвонить</div>
                        <div className="font-bold text-dark text-lg">{contacts.phone}</div>
                      </div>
                    </a>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(13,184,154,0.1)', border: '1px solid rgba(13,184,154,0.2)' }}>
                        <MapPin className="h-5 w-5" style={{ color: 'var(--c-teal)' }} />
                      </div>
                      <div>
                        <div className="text-xs text-muted uppercase tracking-wider font-semibold">Регион работ</div>
                        <div className="font-semibold text-dark">{contacts.address}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(13,184,154,0.1)', border: '1px solid rgba(13,184,154,0.2)' }}>
                        <Clock className="h-5 w-5" style={{ color: 'var(--c-teal)' }} />
                      </div>
                      <div>
                        <div className="text-xs text-muted uppercase tracking-wider font-semibold">Работаем</div>
                        <div className="font-semibold text-dark">{contacts.work_days}: {contacts.work_hours}</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Form */}
            <div className="card rounded-2xl p-8">
              {sent ? (
                <div className="text-center py-10">
                  <div className="h-16 w-16 rounded-full mx-auto mb-5 flex items-center justify-center" style={{ background: 'rgba(13,184,154,0.1)' }}>
                    <CheckCircle2 className="h-8 w-8" style={{ color: 'var(--c-teal)' }} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-dark mb-2">Заявка принята!</h3>
                  <p className="text-muted text-sm">Перезвоним в течение 2 часов в рабочее время.</p>
                  <button onClick={() => { setSent(false); setForm({ name: '', phone: '', comment: '' }) }}
                    className="mt-6 btn-ghost text-sm py-2.5 px-5 rounded-xl">
                    Отправить ещё
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="font-display text-lg font-bold text-dark mb-2">
                    Заявка на «{page.heroTitle}»
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Ваше имя *</label>
                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="Иван Петров" required className="field-input" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Телефон *</label>
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+7 (999) 000-00-00" required type="tel" className="field-input" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Объект и площадь</label>
                    <textarea value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                      placeholder={`Площадь объекта, адрес, особенности — мы быстрее подготовим смету`}
                      rows={3} className="field-input h-auto py-3 resize-none" />
                  </div>
                  <button type="submit" disabled={busy} className="btn-primary w-full justify-center rounded-xl">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {busy ? 'Отправляем...' : 'Получить расчёт бесплатно'}
                  </button>
                  <p className="text-center text-xs text-muted">
                    Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER MINI ── */}
      <footer style={{ background: '#060F08', color: 'rgba(255,255,255,0.5)' }} className="py-8">
        <div className="wrap mx-auto flex flex-col items-start justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-black" style={{ background: 'var(--grad)' }}>М</div>
            <span>© {new Date().getFullYear()} МСК АСФАЛЬТ</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-white transition-colors">Главная</Link>
            {contacts && <a href={tel} className="hover:text-white transition-colors">{contacts.phone}</a>}
          </div>
        </div>
      </footer>
    </div>
  )
}
