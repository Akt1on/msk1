import { useEffect, useState } from 'react'
import { Phone, Menu, X } from 'lucide-react'

const NAV = [
  { href:'#services', label:'Услуги' },
  { href:'#works',    label:'Объекты' },
  { href:'#calculator',label:'Стоимость' },
  { href:'#about',    label:'О компании' },
  { href:'#faq',      label:'FAQ' },
  { href:'#contacts', label:'Контакты' },
]

export default function Header({ phone }: { phone: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)
  const displayPhone = phone || '+7 (495) 123-45-67'
  const tel = 'tel:' + displayPhone.replace(/\D/g,'').replace(/^8/,'+7')

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16)
    fn(); window.addEventListener('scroll', fn, { passive:true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled||open ? 'card border-b border-black/[.06] shadow-sm' : 'bg-transparent'}`}>
        <div className="wrap mx-auto flex h-[68px] items-center justify-between">
          {/* Logo */}
          <a href="#top" onClick={()=>setOpen(false)} className="flex items-center gap-3 group">
            <div className="relative h-10 w-10 rounded-xl flex items-center justify-center overflow-hidden" style={{background:'var(--grad)'}}>
              <span className="font-display text-lg font-black text-white">М</span>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{background:'linear-gradient(135deg,rgba(255,255,255,0.2),transparent)'}}/>
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight leading-none text-dark">МСК АСФАЛЬТ</div>
              <div className="text-[10px] font-medium text-muted mt-0.5">Асфальтирование · Москва и МО</div>
            </div>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV.map(n => (
              <a key={n.href} href={n.href}
                className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-muted hover:text-dark hover:bg-black/[.04] transition-all duration-150">
                {n.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-2.5">
            <a href={tel} className="hidden md:inline-flex items-center gap-2 card rounded-xl px-4 py-2.5 text-sm font-semibold text-dark hover:border-teal transition-all shadow-sm">
              <span className="h-2 w-2 rounded-full bg-green-DEFAULT animate-pulse inline-block" style={{background:'var(--c-green)'}}/>
              {displayPhone}
            </a>
            <a href="#contacts" className="btn-primary text-sm py-2.5 px-5 rounded-xl hidden sm:inline-flex">
              Бесплатный выезд
            </a>
            <a href={tel} className="sm:hidden w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{background:'var(--grad)'}}>
              <Phone className="h-4 w-4"/>
            </a>
            <button onClick={()=>setOpen(v=>!v)} className="lg:hidden w-10 h-10 rounded-xl card flex items-center justify-center text-dark">
              {open ? <X className="h-4 w-4"/> : <Menu className="h-4 w-4"/>}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-40 lg:hidden transition-all duration-300 ${open?'pointer-events-auto':'pointer-events-none'}`}>
        <div onClick={()=>setOpen(false)} className={`absolute inset-0 bg-dark/30 backdrop-blur-sm transition-opacity ${open?'opacity-100':'opacity-0'}`}/>
        <div className={`absolute top-[72px] inset-x-3 card rounded-2xl overflow-hidden transition-all duration-300 ${open?'opacity-100 translate-y-0':'opacity-0 -translate-y-3'}`}>
          <div className="p-3 flex flex-col gap-1">
            {NAV.map(n => (
              <a key={n.href} href={n.href} onClick={()=>setOpen(false)}
                className="flex items-center px-4 py-3.5 rounded-xl font-semibold text-dark hover:bg-black/[.04] transition-all">
                {n.label}
              </a>
            ))}
          </div>
          <div className="border-t border-black/[.06] p-3 grid grid-cols-2 gap-2">
            <a href={tel} className="btn-ghost justify-center rounded-xl py-3 text-sm">
              <Phone className="h-4 w-4"/> Позвонить
            </a>
            <a href="#contacts" onClick={()=>setOpen(false)} className="btn-primary justify-center rounded-xl py-3 text-sm">
              Заявка
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
