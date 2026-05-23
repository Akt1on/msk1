import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Phone, Mail, MapPin, ShieldCheck, FileCheck, Truck, Layers,
  Ruler, Award, Hammer, Mountain, Trees, Droplets,
  ParkingSquare, Square, SquareDashed, PaintBucket, Wrench,
  Construction, Calculator, ChevronRight, Star, Quote, Clock,
  CheckCircle2, LucideIcon, Loader2, Plus, Minus, Send,
} from 'lucide-react'
import Header from '../components/Header'
import { fetchServices, fetchPortfolio, fetchContacts, Service, PortfolioItem, Contact } from '../lib/supabase'
import heroImg from '../assets/hero-asphalt.jpg'

/* ─── Icon registry ─── */
const ICO: Record<string, LucideIcon> = {
  Construction, Hammer, Mountain, Wrench, Trees, Square,
  SquareDashed, ParkingSquare, Droplets, PaintBucket, Layers,
  FileCheck, Truck, Ruler, Award, ShieldCheck,
}
const icon = (n: string): LucideIcon => ICO[n] || Wrench

/* ─── Intersection observer hook ─── */
function useAppear(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect() } }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, vis }
}

/* ─── Counter ─── */
function useCounter(target: number, run: boolean, duration = 1600) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!run) return
    let raf = 0; const s = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - s) / duration)
      const ease = 1 - Math.pow(1 - p, 4)
      setV(Math.round(target * ease))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, run, duration])
  return v
}

/* ═══════════════════════ HERO ═══════════════════════ */
function Hero({ phone }: { phone: string }) {
  const tel = 'tel:' + (phone || '+74951234567').replace(/\D/g,'').replace(/^8/,'+7')
  const display = phone || '+7 (495) 123-45-67'

  return (
    <section id="top" className="hero-bg relative overflow-hidden noise-overlay">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-[600px] w-[600px] rounded-full opacity-30 blur-[120px]"
        style={{background:'radial-gradient(circle,rgba(13,184,154,0.6),transparent 70%)'}}/>
      <div className="pointer-events-none absolute -left-24 bottom-0 h-[400px] w-[400px] rounded-full opacity-20 blur-[100px]"
        style={{background:'radial-gradient(circle,rgba(26,158,52,0.7),transparent 70%)'}}/>

      <div className="wrap mx-auto grid min-h-[88vh] items-center gap-12 py-16 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_480px] lg:py-24">
        {/* Left */}
        <div>
          <div className="pill anim-fade-in mb-6">Работаем в Москве и МО · 24 часа в сутки</div>

          <h1 className="font-display anim-fade-up text-[2.4rem] font-black text-dark sm:text-5xl md:text-6xl xl:text-7xl delay-100">
            Асфальтирование<br/>
            <span className="t-grad">под ключ</span><br/>
            в Москве
          </h1>

          <p className="anim-fade-up delay-200 mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Укладка асфальта, ямочный ремонт, благоустройство и парковки. Собственная техника&nbsp;— <strong className="text-dark font-semibold">31 единица</strong>, материалы по ГОСТ, гарантия&nbsp;<strong className="text-dark font-semibold">5&nbsp;лет</strong>.
          </p>

          <div className="anim-fade-up delay-300 mt-8 flex flex-wrap gap-3">
            <a href="#calculator" className="btn-primary">
              Рассчитать стоимость <ArrowRight className="h-4 w-4"/>
            </a>
            <a href={tel} className="btn-ghost">
              <Phone className="h-4 w-4 text-green-DEFAULT" style={{color:'var(--c-green)'}}/>
              {display}
            </a>
          </div>

          {/* Trust badges */}
          <div className="anim-fade-up delay-400 mt-10 flex flex-wrap gap-3">
            {[
              { icon:'✓', text:'Бесплатный выезд инженера' },
              { icon:'✓', text:'Договор и смета' },
              { icon:'✓', text:'Гарантия 5 лет' },
            ].map(b => (
              <span key={b.text} className="inline-flex items-center gap-1.5 rounded-lg bg-white/60 backdrop-blur border border-white/80 px-3 py-1.5 text-sm font-medium text-dark">
                <span className="text-green-DEFAULT font-bold" style={{color:'var(--c-green)'}}>{b.icon}</span>
                {b.text}
              </span>
            ))}
          </div>

          {/* Stats row */}
          <div className="anim-fade-up delay-500 mt-12 grid grid-cols-3 gap-4 sm:gap-6 max-w-md">
            {[
              { v:'12+', label:'лет опыта' },
              { v:'850+', label:'объектов сдано' },
              { v:'31', label:'единица техники' },
            ].map(s => (
              <div key={s.label}>
                <div className="font-display text-2xl font-black text-dark sm:text-3xl">{s.v}</div>
                <div className="mt-1 text-xs font-medium text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — photo card */}
        <div className="relative anim-scale-in delay-300">
          {/* Floating rating badge */}
          <div className="absolute -left-6 top-8 z-10 card rounded-2xl p-4 shadow-lg anim-float">
            <div className="flex items-center gap-1.5 mb-1">
              {[1,2,3,4,5].map(i=><Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400"/>)}
            </div>
            <div className="text-xs font-bold text-dark">4.9 / 5.0</div>
            <div className="text-[10px] text-muted">247 отзывов</div>
          </div>

          {/* Floating deal badge */}
          <div className="absolute -right-4 bottom-12 z-10 rounded-2xl px-4 py-3 text-white shadow-glow" style={{background:'var(--grad)'}}>
            <div className="text-[10px] font-semibold opacity-80 uppercase tracking-wide">Асфальт от</div>
            <div className="font-display text-xl font-black leading-none">650 ₽/м²</div>
          </div>

          <div className="overflow-hidden rounded-[2rem] shadow-lg relative">
            <img src={heroImg} alt="Укладка асфальта в Москве — МСК АСФАЛЬТ"
              width={960} height={720}
              className="w-full aspect-[4/3] object-cover"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark/40 via-transparent to-transparent"/>
            <div className="absolute bottom-6 left-6 right-6 card rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{background:'var(--grad)'}}>
                  <ShieldCheck className="h-5 w-5"/>
                </div>
                <div>
                  <div className="text-sm font-bold text-dark">Гарантия закреплена договором</div>
                  <div className="text-xs text-muted">Фиксированная цена · Без скрытых доплат</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave divider */}
      <div className="absolute bottom-0 left-0 right-0 h-px divider"/>
    </section>
  )
}

/* ═══════════════════════ TICKER ═══════════════════════ */
const TICKER_ITEMS = [
  '✦ Асфальтирование территорий',
  '✦ Ямочный ремонт дорог',
  '✦ Укладка брусчатки',
  '✦ Благоустройство под ключ',
  '✦ Парковки и разметка',
  '✦ Дренажные системы',
  '✦ Асфальтовая крошка',
  '✦ Установка бордюров',
  '✦ Земляные работы',
  '✦ Озеленение и ландшафт',
]

function Ticker() {
  const row = [...TICKER_ITEMS, ...TICKER_ITEMS]
  return (
    <div className="py-4 overflow-hidden marquee-fade" style={{background:'var(--c-dark)'}}>
      <div className="flex w-max anim-marquee gap-8">
        {row.map((t, i) => (
          <span key={i} className="whitespace-nowrap text-sm font-semibold tracking-wide" style={{color:'rgba(255,255,255,0.55)'}}>
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════ ADVANTAGES ═══════════════════════ */
const ADV = [
  { icon: FileCheck, title: 'Договор на каждый объект', desc: 'Фиксируем сроки, цену и объём работ. Никаких устных договорённостей — только документы.' },
  { icon: ShieldCheck, title: 'Гарантия 5 лет', desc: 'Единственная компания в нише с гарантией 5 лет, закреплённой договором. Приедем и исправим за свой счёт.' },
  { icon: Truck, title: '31 единица техники', desc: 'Собственный парк: асфальтоукладчики, катки, самосвалы, экскаваторы. Не зависим от субподрядчиков.' },
  { icon: Layers, title: 'Материалы по ГОСТ', desc: 'Работаем только с сертифицированными горячими смесями с московских АБЗ. Весовые талоны к каждой партии.' },
  { icon: Ruler, title: 'Бесплатный выезд', desc: 'Инженер-замерщик выезжает на объект, делает обследование, готовит смету — полностью бесплатно.' },
  { icon: Award, title: 'Весь регион', desc: 'Работаем по Москве и всей МО. Выезд в любую точку без наценки за удалённость.' },
]

function Advantages() {
  const { ref, vis } = useAppear()
  return (
    <section className="py-24 md:py-32">
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis ? 'in' : ''}`}>
          <div className="pill mb-5">Почему выбирают нас</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl max-w-2xl">
            6 причин доверить нам <span className="t-grad">ваш объект</span>
          </h2>
          <p className="mt-4 text-lg text-muted max-w-xl">За 12 лет мы выработали стандарты, которых нет у конкурентов.</p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ADV.map((a, i) => (
            <div key={a.title}
              className={`appear ${vis ? 'in' : ''} card rounded-2xl p-7 group hover:-translate-y-1 transition-all duration-300`}
              style={{ transitionDelay: vis ? `${i * 60}ms` : '0ms' }}>
              <div className="h-12 w-12 rounded-xl flex items-center justify-center text-white mb-5"
                style={{background:'var(--grad)'}}>
                <a.icon className="h-5 w-5"/>
              </div>
              <h3 className="font-display text-base font-bold text-dark leading-snug">{a.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{a.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ SERVICES ═══════════════════════ */
function Services({ services, loading }: { services: Service[]; loading: boolean }) {
  const { ref, vis } = useAppear()
  return (
    <section id="services" className="py-24 md:py-32" style={{background:'rgba(13,31,18,0.03)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis ? 'in' : ''}`}>
          <div className="pill mb-5">Услуги</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl max-w-2xl">
            Полный спектр работ <span className="t-grad">по асфальту</span>
          </h2>
          <p className="mt-4 text-lg text-muted max-w-xl">От первичного замера до сдачи объекта — один подрядчик, один договор.</p>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" style={{color:'var(--c-teal)'}}/>
          </div>
        ) : (
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((s, i) => {
              const Ic = icon(s.icon)
              return (
                <div key={s.id}
                  className={`appear ${vis ? 'in' : ''} card rounded-2xl p-6 group hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 relative overflow-hidden cursor-default`}
                  style={{ transitionDelay: vis ? `${i * 40}ms` : '0ms' }}>
                  {/* Top line */}
                  <div className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 rounded-t-2xl"
                    style={{background:'var(--grad)'}}/>
                  <div className="h-11 w-11 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                    style={{background:'var(--grad-soft)', border:'1px solid rgba(13,184,154,0.15)'}}>
                    <Ic className="h-5 w-5" style={{color:'var(--c-teal)'}}/>
                  </div>
                  <h3 className="font-display text-[13px] font-bold text-dark leading-snug">{s.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{s.desc}</p>
                  {s.price && (
                    <div className="mt-4 pt-4 border-t border-black/[.06] flex items-center justify-between">
                      <span className="text-xs font-bold" style={{color:'var(--c-green)'}}>от {s.price} ₽/{s.unit}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted group-hover:translate-x-0.5 transition-transform"/>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

/* ═══════════════════════ PORTFOLIO ═══════════════════════ */
function Works({ portfolio, loading }: { portfolio: PortfolioItem[]; loading: boolean }) {
  const { ref, vis } = useAppear()
  return (
    <section id="works" className="py-24 md:py-32">
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis ? 'in' : ''}`}>
          <div className="pill mb-5">Портфолио</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl max-w-2xl">
            Наши реализованные <span className="t-grad">объекты</span>
          </h2>
          <p className="mt-4 text-lg text-muted max-w-xl">Каждый объект — результат системной работы инженеров и технической команды.</p>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin" style={{color:'var(--c-teal)'}}/>
          </div>
        ) : (
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((w, i) => (
              <div key={w.id}
                className={`appear ${vis ? 'in' : ''} group relative overflow-hidden rounded-2xl shadow-md`}
                style={{ transitionDelay: vis ? `${i * 80}ms` : '0ms' }}>
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={w.img} alt={`${w.title} — асфальтирование МСК АСФАЛЬТ`}
                    loading="lazy" width={800} height={600}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                    style={{ transform: 'scale(1)' }}
                    onMouseEnter={e=>(e.currentTarget.style.transform='scale(1.06)')}
                    onMouseLeave={e=>(e.currentTarget.style.transform='scale(1)')}
                    onError={e=>{(e.target as HTMLImageElement).src=heroImg}}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark/85 via-dark/20 to-transparent"/>
                {/* Type tag */}
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{background:'rgba(13,31,18,0.6)', backdropFilter:'blur(8px)'}}>
                    {w.type}
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="font-display text-xl font-bold">{w.title}</h3>
                  <div className="mt-3 flex items-center gap-4 text-sm text-white/80">
                    <span className="flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5"/>{w.area}</span>
                    <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5"/>{w.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <a href="#contacts" className="btn-ghost inline-flex">
            Заказать аналогичный объект <ArrowRight className="h-4 w-4"/>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ CALCULATOR ═══════════════════════ */
const COATINGS = [
  { label:'Асфальтобетон (горячий)',   price:1450, desc:'Наиболее прочное покрытие для дорог и парковок' },
  { label:'Асфальтовая крошка',        price:650,  desc:'Экономичный вариант для временных дорог и въездов' },
  { label:'Брусчатка (вибролитая)',    price:2400, desc:'Декоративное покрытие для тротуаров и площадок' },
  { label:'Холодный асфальт',          price:890,  desc:'Ямочный ремонт и устранение дефектов покрытия' },
]

function Calculator({ services }: { services: Service[] }) {
  const { ref, vis } = useAppear()
  const [coating, setCoating] = useState(0)
  const [area, setArea]       = useState(500)
  const [layers, setLayers]   = useState(1)

  const rate  = COATINGS[coating].price
  const total = area * rate * layers
  const mid   = Math.round(total * 1.15)

  return (
    <section id="calculator" className="py-24 md:py-32" style={{background:'rgba(13,31,18,0.03)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis ? 'in' : ''}`}>
          <div className="pill mb-5">Калькулятор</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl max-w-2xl">
            Узнайте стоимость <span className="t-grad">за 30 секунд</span>
          </h2>
          <p className="mt-4 text-lg text-muted max-w-xl">Предварительный расчёт. Точная цена — после бесплатного выезда инженера.</p>
        </div>

        <div className={`appear ${vis ? 'in' : ''} mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]`} style={{transitionDelay:'100ms'}}>
          {/* Left — inputs */}
          <div className="card rounded-2xl p-8">
            <h3 className="font-display text-lg font-bold text-dark mb-6">Параметры объекта</h3>

            {/* Coating type */}
            <div className="mb-6">
              <div className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Тип покрытия</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {COATINGS.map((c, i) => (
                  <button key={i} onClick={()=>setCoating(i)}
                    className={`text-left rounded-xl p-3.5 border-[1.5px] transition-all duration-200 ${coating===i ? 'border-teal bg-teal/5' : 'border-black/[.07] hover:border-black/20'}`}
                    style={coating===i ? {borderColor:'var(--c-teal)', background:'rgba(13,184,154,0.05)'} : {}}>
                    <div className={`text-[13px] font-bold ${coating===i ? 'text-dark' : 'text-dark'}`}>{c.label}</div>
                    <div className="text-[11px] text-muted mt-0.5">{c.desc}</div>
                    <div className="text-[13px] font-black mt-2" style={{color:'var(--c-green)'}}>от {c.price.toLocaleString('ru')} ₽/м²</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Area */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-bold uppercase tracking-wider text-muted">Площадь</div>
                <div className="font-display text-lg font-black text-dark">{area.toLocaleString('ru')} м²</div>
              </div>
              <input type="range" min={50} max={10000} step={50} value={area} onChange={e=>setArea(+e.target.value)}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background:`linear-gradient(to right,var(--c-teal) 0%,var(--c-teal) ${(area-50)/(10000-50)*100}%,rgba(0,0,0,0.12) ${(area-50)/(10000-50)*100}%,rgba(0,0,0,0.12) 100%)`
                }}/>
              <div className="flex justify-between text-[11px] text-muted mt-1.5">
                <span>50 м²</span><span>10 000 м²</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {[100,500,1000,5000].map(v=>(
                  <button key={v} onClick={()=>setArea(v)}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${area===v?'text-white':' text-muted hover:text-dark'}`}
                    style={area===v?{background:'var(--grad)'}:{background:'rgba(0,0,0,0.05)'}}>
                    {v.toLocaleString('ru')} м²
                  </button>
                ))}
              </div>
            </div>

            {/* Layers */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Количество слоёв</div>
              <div className="flex items-center gap-4">
                <button onClick={()=>setLayers(l=>Math.max(1,l-1))}
                  className="h-10 w-10 rounded-xl card flex items-center justify-center text-dark hover:border-teal transition-colors">
                  <Minus className="h-4 w-4"/>
                </button>
                <div className="font-display text-2xl font-black text-dark w-8 text-center">{layers}</div>
                <button onClick={()=>setLayers(l=>Math.min(3,l+1))}
                  className="h-10 w-10 rounded-xl card flex items-center justify-center text-dark hover:border-teal transition-colors">
                  <Plus className="h-4 w-4"/>
                </button>
                <span className="text-sm text-muted">{layers===1?'стандарт':layers===2?'усиленный':' максимальный'}</span>
              </div>
            </div>
          </div>

          {/* Right — result */}
          <div className="rounded-2xl p-8 text-white relative overflow-hidden noise-overlay" style={{background:'var(--c-dark)'}}>
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-30 blur-[60px]"
              style={{background:'var(--c-teal)'}}/>
            <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full opacity-20 blur-[60px]"
              style={{background:'var(--c-green)'}}/>
            <div className="relative">
              <div className="text-sm font-semibold opacity-60 mb-2 uppercase tracking-wider">Предварительная стоимость</div>
              <div className="font-display text-5xl font-black leading-none mb-1">
                {total.toLocaleString('ru')} ₽
              </div>
              <div className="text-sm opacity-50 mb-2">до {mid.toLocaleString('ru')} ₽ (с учётом доп. работ)</div>
              <div className="text-xs opacity-40 mb-8">{area.toLocaleString('ru')} м² × {rate.toLocaleString('ru')} ₽ × {layers} сл.</div>

              <div className="h-px mb-8" style={{background:'rgba(255,255,255,0.1)'}}/>

              <div className="space-y-3 mb-8">
                {[
                  'Бесплатный выезд инженера',
                  'Точная смета в течение 24 часов',
                  'Фиксированная цена в договоре',
                  'Гарантия качества 5 лет',
                ].map(t=>(
                  <div key={t} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{color:'var(--c-lime)'}}/>
                    <span className="opacity-85">{t}</span>
                  </div>
                ))}
              </div>

              <a href="#contacts" className="btn-primary w-full justify-center rounded-xl">
                Получить точный расчёт <ArrowRight className="h-4 w-4"/>
              </a>

              <div className="mt-4 text-center text-xs opacity-40">
                Расчёт ориентировочный · Точная цена после выезда
              </div>
            </div>
          </div>
        </div>

        {/* Price table */}
        {services.length > 0 && (
          <div className={`appear ${vis ? 'in' : ''} mt-8 card rounded-2xl overflow-hidden`} style={{transitionDelay:'200ms'}}>
            <div className="px-6 py-4 border-b border-black/[.06]">
              <h3 className="font-display text-sm font-bold text-dark">Прайс-лист — все услуги</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-black/[.06]" style={{background:'rgba(0,0,0,0.02)'}}>
                    <th className="text-left px-6 py-3 text-xs font-bold uppercase tracking-wider text-muted">Услуга</th>
                    <th className="text-right px-6 py-3 text-xs font-bold uppercase tracking-wider text-muted">Цена</th>
                    <th className="text-right px-6 py-3 text-xs font-bold uppercase tracking-wider text-muted">Ед.</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s, i) => (
                    <tr key={s.id} className={`border-b border-black/[.04] hover:bg-black/[.02] transition-colors ${i===services.length-1?'border-0':''}`}>
                      <td className="px-6 py-3.5 font-medium text-dark">{s.title}</td>
                      <td className="px-6 py-3.5 text-right font-bold" style={{color:'var(--c-green)'}}>от {s.price} ₽</td>
                      <td className="px-6 py-3.5 text-right text-muted">{s.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/* ═══════════════════════ STAGES ═══════════════════════ */
const STAGES = [
  { n:'01', title:'Заявка', desc:'Принимаем обращение по телефону, email или форме на сайте. Уточняем тип объекта и задачи.', time:'сразу' },
  { n:'02', title:'Выезд инженера', desc:'Инженер-замерщик приезжает на объект, делает обследование основания и замер площади.', time:'до 24 ч' },
  { n:'03', title:'Смета и договор', desc:'Готовим детальную смету с фиксированной ценой. Подписываем договор с гарантией.', time:'1–2 дня' },
  { n:'04', title:'Подготовка', desc:'Завозим технику, материалы. Готовим основание: планировка, уплотнение, при необходимости — дренаж.', time:'1–3 дня' },
  { n:'05', title:'Укладка асфальта', desc:'Укладываем горячую асфальтобетонную смесь в 1–3 слоя. Контроль температуры и плотности на каждом этапе.', time:'по смете' },
  { n:'06', title:'Сдача объекта', desc:'Подписываем акты выполненных работ. Выдаём гарантийный паспорт объекта на 5 лет.', time:'день Х' },
]

function Stages() {
  const { ref, vis } = useAppear()
  return (
    <section id="stages" className="py-24 md:py-32">
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis ? 'in' : ''}`}>
          <div className="pill mb-5">Процесс работы</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl max-w-2xl">
            От звонка до сдачи <span className="t-grad">под ключ</span>
          </h2>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STAGES.map((s, i) => (
            <div key={s.n}
              className={`appear ${vis?'in':''} card rounded-2xl p-7 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300`}
              style={{ transitionDelay: vis ? `${i * 70}ms` : '0ms' }}>
              <div className="pointer-events-none absolute -right-4 -top-4 font-display text-7xl font-black opacity-[0.04] select-none">{s.n}</div>
              <div className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider mb-5"
                style={{background:'var(--grad-soft)', color:'var(--c-teal)'}}>
                {s.time}
              </div>
              <div className="font-display text-4xl font-black mb-4 t-grad">{s.n}</div>
              <h3 className="font-display text-base font-bold text-dark">{s.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ ABOUT + STATS ═══════════════════════ */
const FLEET = [
  { n:8,  label:'Виброкатков', sub:'от 1 до 14 тонн' },
  { n:5,  label:'Асфальтоукладчиков', sub:'гусеничных и колёсных' },
  { n:12, label:'Самосвалов', sub:'для горячей смеси' },
  { n:6,  label:'Экскаваторов', sub:'земляные работы' },
]

function About() {
  const { ref, vis } = useAppear(0.2)
  const c1 = useCounter(850, vis)
  const c2 = useCounter(12, vis)
  const c3 = useCounter(120, vis)
  const c4 = useCounter(31, vis)

  return (
    <section id="about" className="py-24 md:py-32" style={{background:'var(--c-dark)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className="grid gap-16 lg:grid-cols-2">
          {/* Left */}
          <div>
            <div className="pill mb-5" style={{background:'rgba(255,255,255,0.07)', borderColor:'rgba(255,255,255,0.12)', color:'rgba(255,255,255,0.7)'}}>
              О компании
            </div>
            <h2 className="font-display text-3xl font-black text-white md:text-5xl">
              МСК АСФАЛЬТ — <span style={{background:'var(--grad)', WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent'}}>12 лет</span> на рынке
            </h2>
            <p className="mt-6 text-lg leading-relaxed" style={{color:'rgba(255,255,255,0.6)'}}>
              Мы специализируемся на асфальтировании и благоустройстве территорий в Москве и МО. За 12 лет выполнили более 850 объектов — от частных дворов до крупных промышленных зон.
            </p>
            <p className="mt-4 leading-relaxed" style={{color:'rgba(255,255,255,0.5)'}}>
              В штате 120 специалистов, собственный парк из 31 единицы техники. Работаем только с московскими АСБ, используем материалы по ГОСТ с сертификатами и весовыми талонами.
            </p>

            {/* Counters */}
            <div className="mt-10 grid grid-cols-2 gap-4">
              {[
                { v:c1, suf:'+', label:'объектов сдано' },
                { v:c2, suf:' лет', label:'опыта в нише' },
                { v:c3, suf:'+', label:'специалистов' },
                { v:c4, suf:' ед.', label:'техники в парке' },
              ].map((s,i) => (
                <div key={i} className="rounded-2xl p-5" style={{background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)'}}>
                  <div className="font-display text-3xl font-black" style={{background:'var(--grad)', WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent'}}>
                    {s.v}{s.suf}
                  </div>
                  <div className="text-sm mt-1" style={{color:'rgba(255,255,255,0.5)'}}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — fleet */}
          <div>
            <div className="text-sm font-bold uppercase tracking-wider mb-6" style={{color:'rgba(255,255,255,0.4)'}}>Собственный парк техники</div>
            <div className="grid grid-cols-2 gap-4">
              {FLEET.map((f, i) => (
                <div key={i} className="rounded-2xl p-6" style={{background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)'}}>
                  <div className="font-display text-4xl font-black" style={{background:'var(--grad)', WebkitBackgroundClip:'text', backgroundClip:'text', color:'transparent'}}>{f.n}</div>
                  <div className="text-sm font-bold text-white mt-2">{f.label}</div>
                  <div className="text-xs mt-1" style={{color:'rgba(255,255,255,0.4)'}}>{f.sub}</div>
                </div>
              ))}
            </div>

            {/* Certificates */}
            <div className="mt-6 rounded-2xl p-6" style={{background:'rgba(13,184,154,0.08)', border:'1px solid rgba(13,184,154,0.2)'}}>
              <div className="text-sm font-bold mb-3" style={{color:'var(--c-teal)'}}>Документы и сертификаты</div>
              {[
                'Допуск СРО к строительным работам',
                'Сертификаты на асфальтобетонные смеси',
                'ISO 9001:2015 — система менеджмента качества',
                'Членство в НОСТРОЙ',
              ].map(d => (
                <div key={d} className="flex items-center gap-2 text-sm mt-2" style={{color:'rgba(255,255,255,0.6)'}}>
                  <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{color:'var(--c-teal)'}}/>
                  {d}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ PARTNERS ═══════════════════════ */
const PARTNERS = [
  {name:'Пятёрочка',color:'#E1051A'},{name:'Перекрёсток',color:'#00833E'},
  {name:'Магнит',color:'#E63329'},{name:'Лента',color:'#0072CE'},
  {name:'ВкусВилл',color:'#5FAF41'},{name:'Ашан',color:'#E2231A'},
  {name:'METRO',color:'#003D7A'},{name:'Леруа Мерлен',color:'#78BE20'},
  {name:'Глобус',color:'#F39200'},{name:'Самокат',color:'#F04B00'},
]

function Partners() {
  const row = [...PARTNERS, ...PARTNERS, ...PARTNERS]
  return (
    <section className="py-20 overflow-hidden">
      <div className="wrap mx-auto mb-10">
        <div className="text-center">
          <div className="pill mx-auto mb-4">Наши клиенты</div>
          <h2 className="font-display text-2xl font-black text-dark md:text-3xl">Нам доверяют федеральные сети</h2>
          <p className="mt-3 text-muted max-w-lg mx-auto text-sm">Крупнейшие розничные сети России выбирают нас для асфальтирования своих парковок и территорий</p>
        </div>
      </div>
      <div className="marquee-fade overflow-hidden">
        <div className="flex w-max anim-marquee gap-4">
          {row.map((p, i) => (
            <div key={i} className="card rounded-2xl px-8 h-20 flex items-center justify-center flex-shrink-0 min-w-[160px]">
              <span className="font-display text-lg font-black whitespace-nowrap" style={{color:p.color}}>{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ TESTIMONIALS ═══════════════════════ */
const REVIEWS = [
  { name:'Алексей Воронов', role:'Управляющий ТЦ «Меридиан»', text:'Асфальтировали парковку площадью 4 200 м². Работа выполнена точно в срок, без сюрпризов по смете. Уже второй год эксплуатации — покрытие без нареканий.', rating:5 },
  { name:'Марина Козлова',  role:'Председатель СНТ «Берёзки»', text:'Заказывали асфальтирование всех дорог посёлка — 12 улиц. Команда отработала профессионально: убрали после себя, предупреждали о каждом этапе.', rating:5 },
  { name:'Дмитрий Соколов', role:'Директор логистического центра', text:'Заасфальтировали въезд и разгрузочную зону склада, 3 500 м². Технология соблюдена полностью — плотность проверяли при нас. Рекомендую.', rating:5 },
  { name:'Светлана Орлова',  role:'Девелопер, ЖК «Романово»', text:'Комплексное благоустройство ЖК — дворы, парковки, тротуары. Завершили всё за 18 дней при плане 21 день. Жильцы довольны.', rating:5 },
]

function Testimonials() {
  const { ref, vis } = useAppear()
  const [active, setActive] = useState(0)
  const r = REVIEWS[active]

  return (
    <section className="py-24 md:py-32" style={{background:'rgba(13,31,18,0.03)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis?'in':''} text-center mb-14`}>
          <div className="pill mx-auto mb-5">Отзывы</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl">Что говорят клиенты</h2>
        </div>

        <div className={`appear ${vis?'in':''} max-w-3xl mx-auto`} style={{transitionDelay:'100ms'}}>
          <div className="card rounded-2xl p-10">
            <Quote className="h-10 w-10 mb-6" style={{color:'var(--c-teal)'}}/>
            <p className="text-xl font-medium leading-relaxed text-dark md:text-2xl">«{r.text}»</p>
            <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="font-bold text-dark">{r.name}</div>
                <div className="text-sm text-muted mt-0.5">{r.role}</div>
                <div className="flex gap-1 mt-2">
                  {[...Array(r.rating)].map((_,k)=><Star key={k} className="h-4 w-4 fill-amber-400 text-amber-400"/>)}
                </div>
              </div>
              <div className="flex gap-2">
                {REVIEWS.map((_,k) => (
                  <button key={k} onClick={()=>setActive(k)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${k===active?'w-8':'w-2.5 bg-black/10'}`}
                    style={k===active?{background:'var(--grad)',width:'2rem'}:{}}/>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Rating summary */}
        <div className={`appear ${vis?'in':''} mt-10 grid grid-cols-3 gap-5 max-w-lg mx-auto text-center`} style={{transitionDelay:'200ms'}}>
          {[{v:'4.9',l:'Яндекс Карты'},{v:'247',l:'отзывов'},{v:'98%',l:'рекомендуют'}].map(s=>(
            <div key={s.l} className="card rounded-2xl p-5">
              <div className="font-display text-2xl font-black t-grad">{s.v}</div>
              <div className="text-xs text-muted mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ FAQ ═══════════════════════ */
const FAQS = [
  { q:'Сколько стоит асфальтирование 1 м² в Москве?', a:'Зависит от типа покрытия: асфальтовая крошка — от 650 ₽/м², асфальтобетон — от 1 450 ₽/м², брусчатка — от 2 400 ₽/м². Итоговая цена рассчитывается после бесплатного выезда инженера — с учётом состояния основания, толщины укладки и доп. работ.' },
  { q:'Как долго занимает укладка асфальта?', a:'Небольшой двор до 500 м² — 2–3 рабочих дня. Парковка 1 000–5 000 м² — 5–12 дней. Крупные объекты рассчитываются индивидуально по техзаданию.' },
  { q:'Какую гарантию вы даёте?', a:'Гарантия 5 лет на все виды асфальтирования и благоустройства. Условия фиксируются в договоре — если в гарантийный период появятся дефекты по нашей вине, устраним бесплатно.' },
  { q:'Работаете ли зимой?', a:'Горячий асфальтобетон укладываем при температуре от +5°C. В холодный период выполняем ямочный ремонт холодным асфальтом, а также подготовительные и земляные работы.' },
  { q:'Нужен ли проект для асфальтирования?', a:'Для объектов до 1 000 м² (двор, въезд, парковка) проект не требуется. Для дорог и крупных территорий наши инженеры составят техническое задание и план работ.' },
  { q:'Вы работаете в Московской области?', a:'Да, работаем по всей МО без наценки за удалённость в пределах региона. Выезд инженера — бесплатно.' },
  { q:'Есть ли скидки на большие объёмы?', a:'Да, при объёме от 1 000 м² предоставляем скидку от 5%, от 5 000 м² — от 12%. Обсудим индивидуальные условия на этапе сметы.' },
]

function FAQ() {
  const { ref, vis } = useAppear()
  const [open, setOpen] = useState<number|null>(null)

  return (
    <section id="faq" className="py-24 md:py-32">
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis?'in':''} text-center mb-14`}>
          <div className="pill mx-auto mb-5">FAQ</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl">Частые вопросы</h2>
          <p className="mt-4 text-muted max-w-lg mx-auto">Отвечаем на вопросы, которые задают до 80% наших клиентов перед заключением договора.</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className={`appear ${vis?'in':''} card rounded-2xl overflow-hidden`}
              style={{ transitionDelay: vis ? `${i * 50}ms` : '0ms' }}>
              <button onClick={()=>setOpen(o=>o===i?null:i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left">
                <span className="font-semibold text-dark text-[15px] leading-snug">{f.q}</span>
                <div className={`h-7 w-7 rounded-lg flex-shrink-0 flex items-center justify-center text-white transition-all duration-300 ${open===i?'rotate-45':''}`}
                  style={{background: open===i ? 'var(--grad)' : 'rgba(0,0,0,0.06)'}}>
                  <Plus className="h-3.5 w-3.5" style={{color: open===i ? 'white' : '#5A7363'}}/>
                </div>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${open===i?'max-h-60':'max-h-0'}`}>
                <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ CONTACTS / CTA ═══════════════════════ */
function Contacts({ contacts }: { contacts: Contact | null }) {
  const { ref, vis } = useAppear()
  const [form, setForm]   = useState({ name:'', phone:'', comment:'' })
  const [sent, setSent]   = useState(false)
  const [busy, setBusy]   = useState(false)
  const c = contacts
  const tel = c ? 'tel:'+c.phone.replace(/\D/g,'').replace(/^8/,'+7') : 'tel:+74951234567'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone) return
    setBusy(true)
    setTimeout(() => { setSent(true); setBusy(false) }, 900)
  }

  return (
    <section id="contacts" className="py-24 md:py-32" style={{background:'rgba(13,31,18,0.03)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis?'in':''} grid gap-10 lg:grid-cols-[1.2fr_1fr]`}>
          {/* Left */}
          <div>
            <div className="pill mb-5">Оставьте заявку</div>
            <h2 className="font-display text-3xl font-black text-dark md:text-5xl">
              Бесплатный выезд <span className="t-grad">инженера</span>
            </h2>
            <p className="mt-5 text-lg text-muted max-w-md">
              Заполните форму — инженер приедет на объект в течение 24 часов, сделает замер и подготовит смету бесплатно.
            </p>

            <div className="mt-10 space-y-4">
              {c && (
                <>
                  <a href={tel} className="flex items-center gap-4 group">
                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-white flex-shrink-0" style={{background:'var(--grad)'}}>
                      <Phone className="h-5 w-5"/>
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase tracking-wider font-semibold">Телефон</div>
                      <div className="font-bold text-dark text-lg group-hover:text-green-DEFAULT transition-colors" style={{'--tw-text-opacity':'1'} as React.CSSProperties}>{c.phone}</div>
                    </div>
                  </a>
                  <a href={`mailto:${c.email}`} className="flex items-center gap-4 group">
                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{background:'rgba(13,184,154,0.1)', border:'1px solid rgba(13,184,154,0.2)'}}>
                      <Mail className="h-5 w-5" style={{color:'var(--c-teal)'}}/>
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase tracking-wider font-semibold">Email</div>
                      <div className="font-semibold text-dark group-hover:text-teal-DEFAULT transition-colors">{c.email}</div>
                    </div>
                  </a>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{background:'rgba(13,184,154,0.1)', border:'1px solid rgba(13,184,154,0.2)'}}>
                      <MapPin className="h-5 w-5" style={{color:'var(--c-teal)'}}/>
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase tracking-wider font-semibold">Регион работ</div>
                      <div className="font-semibold text-dark">{c.address}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{background:'rgba(13,184,154,0.1)', border:'1px solid rgba(13,184,154,0.2)'}}>
                      <Clock className="h-5 w-5" style={{color:'var(--c-teal)'}}/>
                    </div>
                    <div>
                      <div className="text-xs text-muted uppercase tracking-wider font-semibold">Режим работы</div>
                      <div className="font-semibold text-dark">{c.work_days}: {c.work_hours}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right — form */}
          <div className={`appear ${vis?'in':''}`} style={{transitionDelay:'150ms'}}>
            <div className="card rounded-2xl p-8">
              {sent ? (
                <div className="text-center py-10">
                  <div className="h-16 w-16 rounded-full mx-auto mb-5 flex items-center justify-center" style={{background:'rgba(13,184,154,0.1)'}}>
                    <CheckCircle2 className="h-8 w-8" style={{color:'var(--c-teal)'}}/>
                  </div>
                  <h3 className="font-display text-xl font-bold text-dark mb-2">Заявка принята!</h3>
                  <p className="text-muted text-sm">Инженер свяжется с вами в течение 2 часов в рабочее время.</p>
                  <button onClick={()=>{setSent(false);setForm({name:'',phone:'',comment:''})}}
                    className="mt-6 btn-ghost text-sm py-2.5 px-5 rounded-xl">
                    Отправить ещё
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Ваше имя *</label>
                    <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                      placeholder="Иван Петров" required
                      className="field-input"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Телефон *</label>
                    <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
                      placeholder="+7 (999) 000-00-00" required type="tel"
                      className="field-input"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">Описание объекта</label>
                    <textarea value={form.comment} onChange={e=>setForm(f=>({...f,comment:e.target.value}))}
                      placeholder="Площадь, тип покрытия, адрес объекта..."
                      rows={3} className="field-input h-auto py-3 resize-none"/>
                  </div>
                  <button type="submit" disabled={busy} className="btn-primary w-full justify-center rounded-xl">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4"/>}
                    {busy ? 'Отправляем...' : 'Получить бесплатный расчёт'}
                  </button>
                  <p className="text-center text-xs text-muted">
                    Нажимая кнопку, вы соглашаетесь с{' '}
                    <a href="#" className="underline hover:text-dark transition-colors">политикой конфиденциальности</a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ SERVICE LINKS HUB ═══════════════════════ */
const ASPHALT_LINKS = [
  { slug:'asfaltirovanie-dorog',         label:'Асфальтирование дорог',           price:'от 1 450 ₽/м²', emoji:'🛣️' },
  { slug:'asfaltirovanie-dvorov',        label:'Асфальтирование дворов',          price:'от 1 350 ₽/м²', emoji:'🏠' },
  { slug:'asfaltirovanie-parkovok',      label:'Асфальтирование парковок',        price:'от 1 450 ₽/м²', emoji:'🅿️' },
  { slug:'asfaltirovanie-snt',           label:'Асфальтирование в СНТ',           price:'от 1 200 ₽/м²', emoji:'🌿' },
  { slug:'asfaltirovanie-skladov-angarov', label:'Асфальтирование складов и ангаров', price:'от 1 550 ₽/м²', emoji:'🏭' },
  { slug:'asfaltirovanie-territorii',    label:'Асфальтирование территорий',      price:'от 1 350 ₽/м²', emoji:'🏗️' },
  { slug:'asfaltovaya-kroshka',          label:'Асфальтовая крошка',              price:'от 650 ₽/м²',   emoji:'💰' },
  { slug:'yamochny-remont',              label:'Ямочный ремонт',                  price:'от 3 200 ₽/м²', emoji:'🔧' },
]
const TILE_LINKS = [
  { slug:'ukladka-trotuarnoj-plitki',   label:'Укладка тротуарной плитки',        price:'от 1 100 ₽/м²', emoji:'🚶' },
  { slug:'ukladka-bruschatkі',          label:'Укладка брусчатки',                price:'от 2 400 ₽/м²', emoji:'🏰' },
  { slug:'ustanovka-bordyurov',         label:'Установка бордюров',               price:'от 750 ₽/п.м.', emoji:'📏' },
]

function ServiceLinksHub() {
  const { ref, vis } = useAppear()
  return (
    <section className="py-24 md:py-32" style={{background:'rgba(13,31,18,0.03)'}}>
      <div className="wrap mx-auto">
        <div ref={ref} className={`appear ${vis?'in':''}`}>
          <div className="pill mb-5">Все услуги</div>
          <h2 className="font-display text-3xl font-black text-dark md:text-5xl mb-3">
            Наши направления <span className="t-grad">работ</span>
          </h2>
          <p className="text-muted max-w-xl mb-14 text-lg">
            Кликните на нужную услугу — подробное описание, технология, прайс и форма заявки на отдельной странице.
          </p>
        </div>

        {/* Асфальтирование */}
        <div className={`appear ${vis?'in':''}`} style={{transitionDelay:'80ms'}}>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white text-lg" style={{background:'var(--grad)'}}>🛣️</div>
            <div>
              <h3 className="font-display text-xl font-black text-dark">Асфальтирование</h3>
              <p className="text-sm text-muted">Главное направление — все типы объектов</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-12">
            {ASPHALT_LINKS.map((l,i) => (
              <Link key={l.slug} to={`/${l.slug}`}
                className={`appear ${vis?'in':''} card rounded-2xl p-5 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 group`}
                style={{transitionDelay: vis ? `${100 + i*40}ms` : '0ms'}}>
                <div className="text-2xl mb-3">{l.emoji}</div>
                <div className="font-display text-sm font-bold text-dark leading-snug mb-2 group-hover:text-green-DEFAULT transition-colors" style={{'--tw-text-opacity':'1'} as React.CSSProperties}>
                  {l.label}
                </div>
                <div className="text-xs font-black" style={{color:'var(--c-green)'}}>{l.price}</div>
                <div className="mt-3 flex items-center gap-1 text-xs text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  Подробнее <ChevronRight className="h-3 w-3"/>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Плитка и бордюры */}
        <div className={`appear ${vis?'in':''}`} style={{transitionDelay:'200ms'}}>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white text-lg" style={{background:'linear-gradient(135deg,#0DB89A,#00B4D8)'}}>🏰</div>
            <div>
              <h3 className="font-display text-xl font-black text-dark">Плитка, брусчатка, бордюры</h3>
              <p className="text-sm text-muted">Дополнительные покрытия и элементы благоустройства</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {TILE_LINKS.map((l,i) => (
              <Link key={l.slug} to={`/${l.slug}`}
                className={`appear ${vis?'in':''} card rounded-2xl p-5 hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 group`}
                style={{transitionDelay: vis ? `${240 + i*50}ms` : '0ms'}}>
                <div className="text-2xl mb-3">{l.emoji}</div>
                <div className="font-display text-sm font-bold text-dark leading-snug mb-2 group-hover:text-green-DEFAULT transition-colors" style={{'--tw-text-opacity':'1'} as React.CSSProperties}>
                  {l.label}
                </div>
                <div className="text-xs font-black" style={{color:'var(--c-green)'}}>{l.price}</div>
                <div className="mt-3 flex items-center gap-1 text-xs text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  Подробнее <ChevronRight className="h-3 w-3"/>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* CTA strip */}
        <div className={`appear ${vis?'in':''} mt-12 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6`}
          style={{background:'var(--c-dark)', transitionDelay:'350ms'}}>
          <div>
            <div className="font-display text-xl font-black text-white mb-1">Не нашли нужную услугу?</div>
            <div className="text-sm" style={{color:'rgba(255,255,255,0.55)'}}>Позвоните — выполняем все виды дорожных и благоустроительных работ</div>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <a href="#contacts" className="btn-primary rounded-xl text-sm py-3 px-5">
              Оставить заявку
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════ FOOTER ═══════════════════════ */
function Footer({ services, contacts }: { services: Service[]; contacts: Contact|null }) {
  const c = contacts
  const tel = c ? 'tel:'+c.phone.replace(/\D/g,'').replace(/^8/,'+7') : '#'
  const year = new Date().getFullYear()

  return (
    <footer style={{background:'#060F08', color:'rgba(255,255,255,0.55)'}}>
      <div className="wrap mx-auto py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <a href="#top" className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-display font-black" style={{background:'var(--grad)'}}>М</div>
              <div>
                <div className="font-display text-sm font-bold text-white leading-none">МСК АСФАЛЬТ</div>
                <div className="text-[10px] mt-0.5 opacity-50">Асфальтирование · Москва и МО</div>
              </div>
            </a>
            <p className="text-sm leading-relaxed">Асфальтирование и благоустройство территорий под ключ. Работаем с 2012 года.</p>
            {c && (
              <div className="mt-6 space-y-2">
                <a href={tel} className="flex items-center gap-2 text-sm text-white hover:opacity-80 transition-opacity font-semibold">
                  <Phone className="h-4 w-4" style={{color:'var(--c-teal)'}}/>{c.phone}
                </a>
                <a href={`mailto:${c.email}`} className="flex items-center gap-2 text-sm hover:text-white transition-colors">
                  <Mail className="h-4 w-4" style={{color:'var(--c-teal)'}}/>{c.email}
                </a>
              </div>
            )}
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-5">Услуги</h4>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0,6).map(s => (
                <li key={s.id}><a href="#services" className="hover:text-white transition-colors">{s.title}</a></li>
              ))}
            </ul>
          </div>

          {/* More services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-5">Ещё услуги</h4>
            <ul className="space-y-2.5 text-sm">
              {services.slice(6).map(s => (
                <li key={s.id}><a href="#services" className="hover:text-white transition-colors">{s.title}</a></li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-5">Информация</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#about" className="hover:text-white transition-colors">О компании</a></li>
              <li><a href="#works" className="hover:text-white transition-colors">Наши объекты</a></li>
              <li><a href="#calculator" className="hover:text-white transition-colors">Калькулятор цен</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#contacts" className="hover:text-white transition-colors">Контакты</a></li>
              <li><a href="/admin" className="hover:text-white transition-colors opacity-40">Панель управления</a></li>
            </ul>
            {c && (
              <div className="mt-6 text-sm">
                <div className="text-white/40 text-xs uppercase tracking-wider font-bold mb-2">Режим работы</div>
                <div>{c.work_days}: {c.work_hours}</div>
                <div>Вс: по согласованию</div>
              </div>
            )}
          </div>
        </div>

        <div className="h-px mt-12 mb-8" style={{background:'rgba(255,255,255,0.07)'}}/>

        <div className="flex flex-col items-start justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <div>© {year} МСК АСФАЛЬТ. Все права защищены.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Политика конфиденциальности</a>
            <a href="#" className="hover:text-white transition-colors">Договор оферты</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ═══════════════════════ PAGE ROOT ═══════════════════════ */
export default function HomePage() {
  const [services,  setServices]  = useState<Service[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [contacts,  setContacts]  = useState<Contact|null>(null)
  const [loadingSvc,  setLoadingSvc]  = useState(true)
  const [loadingPort, setLoadingPort] = useState(true)

  const load = useCallback(async () => {
    fetchServices().then(d=>{setServices(d);setLoadingSvc(false)}).catch(()=>setLoadingSvc(false))
    fetchPortfolio().then(d=>{setPortfolio(d);setLoadingPort(false)}).catch(()=>setLoadingPort(false))
    fetchContacts().then(setContacts).catch(()=>{})
  }, [])

  useEffect(()=>{ load() }, [load])

  return (
    <div className="min-h-screen" style={{background:'#F0FAF3'}}>
      <Header phone={contacts?.phone || ''} />
      <main>
        <Hero phone={contacts?.phone || ''} />
        <Ticker />
        <Advantages />
        <Services services={services} loading={loadingSvc} />
        <Works portfolio={portfolio} loading={loadingPort} />
        <Calculator services={services} />
        <Stages />
        <About />
        <Partners />
        <Testimonials />
        <ServiceLinksHub />
        <FAQ />
        <Contacts contacts={contacts} />
      </main>
      <Footer services={services} contacts={contacts} />
    </div>
  )
}
