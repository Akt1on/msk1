interface Props { eyebrow: string; title: string; desc?: string; align?: 'left'|'center' }
export default function SectionTitle({ eyebrow, title, desc, align='center' }: Props) {
  return (
    <div className={align==='center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}>
      <div className="pill mb-5" style={align==='center'?{display:'inline-flex'}:{}}>{eyebrow}</div>
      <h2 className="font-display text-3xl font-black text-dark md:text-5xl">{title}</h2>
      {desc && <p className="mt-4 text-lg text-muted">{desc}</p>}
    </div>
  )
}
