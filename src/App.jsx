import { useEffect, useState } from 'react'
import { siWhatsapp } from 'simple-icons'
import { defaults, merge } from './content.js'
import Reviews from './Reviews.jsx'
import Gallery from './Gallery.jsx'
import Admin from './Admin.jsx'

const planks = (w) => `repeating-linear-gradient(90deg,#B89A74 0 ${w}px,#8F7453 ${w}px ${w + 4}px)`

function tone({ colour, texture }) {
  if (texture === 'planks') return planks(48)
  if (texture === 'pebbledash') return `radial-gradient(#6F675A 30%,transparent 32%) 0 0/12px 12px,${colour}`
  return colour
}

function useContent() {
  const [content, setContent] = useState(defaults)
  useEffect(() => {
    fetch('/api/content')
      .then((r) => (r.ok ? r.json() : null))
      .then((saved) => saved && setContent(merge(defaults, saved)))
      .catch(() => {})
  }, [])
  return content
}

// turns email addresses and web links in plain text into links
function linkify(text) {
  return text.split(/(https:\/\/[^\s]+[^\s.,]|[\w.+-]+@[\w-]+\.[\w.]*\w)/g).map((part, i) => {
    if (i % 2 === 0) return part
    return <a key={i} href={part.startsWith('https') ? part : `mailto:${part}`}>{part}</a>
  })
}

const lines = (text) => text.split('\n').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)

function usePhotos() {
  const [photos, setPhotos] = useState([])
  useEffect(() => {
    fetch('/api/gallery')
      .then((r) => (r.ok ? r.json() : null))
      .then((rows) => Array.isArray(rows) && setPhotos(rows))
      .catch(() => {})
  }, [])
  return photos
}

function Mark({ size, label }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path fill="#1C2321" d="M4 3h32v8H4zM4 11h8v5H4zM28 24h8v5h-8zM4 29h32v8H4z" />
      <path fill="#D9A441" d="M4 16h32v8H4z" />
    </svg>
  )
}

function Home() {
  const c = useContent()
  const photos = usePhotos()
  const { business, top, services, quote } = c
  const [colour, setColour] = useState(0)
  const [before, setBefore] = useState(null)
  const [picked, setPicked] = useState([])
  const wall = c.wallColours[colour] ?? c.wallColours[0]
  const tel = `tel:${business.phone.replace(/[^\d+]/g, '')}`
  const chosen = picked.filter((n) => services.some((s) => s.name === n))
  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))
  const body = `Hello, I would like a quote for: ${chosen.join(', ') || '[describe the job]'}\n\nName:\nPhone:\nPostcode:`
  const mail = `mailto:${business.email}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`
  const whatsapp = `https://wa.me/${business.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Hello, I would like a quote for: ')}`

  return (
    <div className="wrap">
      <header className="header">
        <Mark size={64} label={business.name} />
        <nav>
          <a href="#services">Services</a>
          {photos.length > 0 && <a href="#gallery">Gallery</a>}
          <a href="#contact">Free quote</a>
          <a href={tel}><strong>{business.phone}</strong></a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="rise eyebrow">{top.tagline}</p>
          <h1 className="rise d1">{lines(top.headline)}</h1>
          <p className="rise d2 lead">{top.intro}</p>
          <a className="rise d3 btn" href="#contact">{top.button}</a>
          <p className="eyebrow">Open {business.hours}</p>

          <div className="room" role="img" aria-label="A painted room corner">
            <div className="ceiling" />
            <div className="wallarea" style={before ? { background: before } : undefined}>
              {/* a new key restarts the roller sweep over the previous colour */}
              <div key={colour} className={before ? 'paint again' : 'paint'} style={{ backgroundColor: wall?.colour }} />
              <div className="shade" />
            </div>
            <div className="skirting" />
            <div className="floor" style={{ background: planks(120) }} />
          </div>
          {wall && (
            <div className="picker">
              <span>{top.wallLabel}: <strong>{wall.name}</strong></span>
              <div>
                {c.wallColours.map((w, i) => (
                  <button key={i} className="swatch" style={{ background: w.colour }} aria-label={w.name} aria-pressed={w === wall} onClick={() => { if (w !== wall) { setBefore(wall.colour); setColour(i) } }} />
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="services" className="services">
          <h2 className="reveal">{c.servicesHeading}</h2>
          <p className="intro">{c.servicesIntro}</p>
          <div className="grid">
            {services.map((s, i) => (
              <article key={i} className="reveal">
                <div className="tone" style={{ background: tone(s) }} />
                <div className="text"><h3>{s.name}</h3><p>{s.note}</p></div>
              </article>
            ))}
          </div>
        </section>

        <Gallery heading={c.galleryHeading} photos={photos} />

        <Reviews text={c.reviews} />

        {c.faqs.length > 0 && (
          <section id="faq" className="faq">
            <h2>{c.faqHeading}</h2>
            {c.faqs.map((f, i) => (
              <details key={i}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </section>
        )}

        <section id="contact" className="contact">
          <div className="quote">
            <h2>{quote.heading}</h2>
            <p>{quote.intro}</p>
            <div className="chips">
              {services.map((s, i) => (
                <button key={i} aria-pressed={picked.includes(s.name)} onClick={() => toggle(s.name)}>{s.name}</button>
              ))}
            </div>
            <a className="btn ochre" href={mail}>{quote.button} ({chosen.length} selected)</a>
          </div>
          <address>
            <a className="big" href={tel}>{business.phone}</a>
            <a href={`mailto:${business.email}`}>{business.email}</a>
            <p>{business.website}<br />{business.location}<br />{business.hours}</p>
          </address>
        </section>
      </main>

      <footer>
        <div><Mark size={24} /><span>{business.copyright}</span></div>
        <div><a href="/privacy">Privacy policy</a><a href="/terms">Terms and conditions</a></div>
      </footer>

      <a className="whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={siWhatsapp.path} /></svg>
      </a>
    </div>
  )
}

function Legal({ page }) {
  const c = useContent()
  const { title, updated, sections } = c[page]
  return (
    <main className="legal">
      <a className="back" href="/"><Mark size={32} /><span>Back to {c.business.name}</span></a>
      <h1>{title}</h1>
      <p>Last updated: {updated}</p>
      {sections.map((s, i) => (
        <section key={i}>
          <h2>{s.heading}</h2>
          {s.text.split(/\n\s*\n/).map((p, j) => <p key={j}>{linkify(p)}</p>)}
        </section>
      ))}
      <p className="eyebrow">{c.business.copyright}</p>
    </main>
  )
}

export default function App({ path }) {
  if (path === '/admin') return <Admin />
  if (path === '/privacy') return <Legal key="privacy" page="privacy" />
  if (path === '/terms') return <Legal key="terms" page="terms" />
  return <Home />
}
