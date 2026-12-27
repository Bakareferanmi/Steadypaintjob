import { useState } from 'react'
import { siWhatsapp } from 'simple-icons'
import legal from './legal.js'
import Reviews from './Reviews.jsx'
import Admin from './Admin.jsx'

const PHONE = '07833 889202'
const EMAIL = 'steadyarif365@gmail.com'

const colours = [
  { name: 'Sage', hex: '#A9B8A0' },
  { name: 'Harbour blue', hex: '#2F4A6B' },
  { name: 'Ochre', hex: '#D9A441' },
  { name: 'Plum', hex: '#6E4558' },
  { name: 'Limewash', hex: '#D8D2C4' }
]

const WHATSAPP = `https://wa.me/447833889202?text=${encodeURIComponent('Hello, I would like a quote for: ')}`

const faqs = [
  ['How do I get a quote?', 'Call, send a WhatsApp message or email us with the work you need. Online estimates are available, and photos of the space help.'],
  ['Are quotes free?', 'Yes, we offer free quotations.'],
  ['Where do you work?', 'We are based in London and work for both homes and businesses.'],
  ['Do you supply the paint and materials?', 'Your written quote sets out the work, the materials and the price, so you know what is included before we start.'],
  ['How do deposits and payment work?', 'Any deposit, the payment due date and accepted payment methods are stated in your written quote and agreed before work starts.'],
  ['When are you open?', 'Monday to Friday, 9:00 am to 7:00 pm.']
]

const planks = (w) => `repeating-linear-gradient(90deg,#B89A74 0 ${w}px,#8F7453 ${w}px ${w + 2}px)`

const services = [
  ['Interior finishes', 'Walls, ceilings and woodwork indoors.', '#A9B8A0'],
  ['Exterior finishes', 'Outside surfaces, painted and finished.', '#2F4A6B'],
  ['Mould treatment and repairs', 'Treat the problem, then make good.', '#5F6F63'],
  ['Wall and ceiling plastering', 'A smooth base before any paint.', '#C9C6BC'],
  ['Caulking and pebbledash', 'Sealed gaps and textured render.', 'radial-gradient(#6F675A 30%,transparent 32%) 0 0/11px 11px,#B7AD9B'],
  ['Limewash and floor painting', 'Soft limewash walls and painted floors.', '#D8D2C4'],
  ['Furniture assembly and painting', 'Built, then painted to suit the room.', '#D9A441'],
  ['Laminate and adhesive flooring', 'New floors laid and fitted.', planks(46)]
]

function Mark({ size, label }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path fill="#1C2321" d="M4 3h32v8H4zM4 11h8v5H4zM28 24h8v5h-8zM4 29h32v8H4z" />
      <path fill="#D9A441" d="M4 16h32v8H4z" />
    </svg>
  )
}

function Home() {
  const [colour, setColour] = useState(0)
  const [picked, setPicked] = useState([])
  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]))
  const body = `Hello, I would like a quote for: ${picked.join(', ') || '[describe the job]'}\n\nName:\nPhone:\nPostcode:`
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`

  return (
    <div className="wrap">
      <header className="header">
        <Mark size={64} label="Steady Painting and Decoration" />
        <nav>
          <a href="#services">Services</a>
          <a href="#contact">Free quote</a>
          <a href="tel:07833889202"><strong>{PHONE}</strong></a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="rise eyebrow">Professional painters and decorators in London</p>
          <h1 className="rise d1">Steady hands.<br />Clean lines.</h1>
          <p className="rise d2 lead">Interior and exterior work for homes and businesses. Free quotations and online estimates.</p>
          <a className="rise d3 btn" href="#contact">Get a free quote</a>
          <p className="eyebrow">Open Monday to Friday, 9:00 am to 7:00 pm</p>

          <div className="room" role="img" aria-label="A painted room corner">
            <div className="ceiling" />
            <div className="wallarea">
              <div className="paint" style={{ backgroundColor: colours[colour].hex }} />
              <div className="shade" />
            </div>
            <div className="skirting" />
            <div className="floor" style={{ background: planks(118) }} />
          </div>
          <div className="picker">
            <span>Try a wall colour: <strong>{colours[colour].name}</strong></span>
            <div>
              {colours.map((c, i) => (
                <button key={c.name} className="swatch" style={{ background: c.hex }} aria-label={c.name} aria-pressed={i === colour} onClick={() => setColour(i)} />
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="services">
          <h2 className="reveal">What we do</h2>
          <div className="grid">
            {services.map(([name, note, tone]) => (
              <article key={name} className="reveal">
                <div className="tone" style={{ background: tone }} />
                <div className="text"><h3>{name}</h3><p>{note}</p></div>
              </article>
            ))}
          </div>
        </section>

        <Reviews />

        <section id="faq" className="faq">
          <h2>Common questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        <section id="contact" className="contact">
          <div className="quote">
            <h2>Get your free quote.</h2>
            <p>Tap the work you need, then email it to us for an online estimate.</p>
            <div className="chips">
              {services.map(([name]) => (
                <button key={name} aria-pressed={picked.includes(name)} onClick={() => toggle(name)}>{name}</button>
              ))}
            </div>
            <a className="btn ochre" href={mail}>Email my request ({picked.length} selected)</a>
          </div>
          <address>
            <a className="big" href="tel:07833889202">{PHONE}</a>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <p>steadypaintjob.com<br />London<br />Monday to Friday, 9:00 am to 7:00 pm</p>
          </address>
        </section>
      </main>

      <footer>
        <div><Mark size={24} /><span>© 2026 Steady Painting and Decoration · steadypaintjob.com. All rights reserved.</span></div>
        <div><a href="/privacy">Privacy policy</a><a href="/terms">Terms and conditions</a></div>
      </footer>

      <a className="whatsapp" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={siWhatsapp.path} /></svg>
      </a>
    </div>
  )
}

function Legal({ page }) {
  return (
    <main className="legal">
      <a className="back" href="/"><Mark size={32} /><span>Back to Steady Painting and Decoration</span></a>
      <h1>{page.title}</h1>
      <p>Last updated: 27 December 2026</p>
      {page.sections.map(([heading, paragraphs]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {/* fixed text from legal.js, never user input */}
          {paragraphs.map((p) => <p key={p} dangerouslySetInnerHTML={{ __html: p }} />)}
        </section>
      ))}
      <p className="eyebrow">© 2026 Steady Painting and Decoration · steadypaintjob.com</p>
    </main>
  )
}

export default function App({ path }) {
  if (path === '/admin') return <Admin />
  if (path === '/privacy') return <Legal page={legal.privacy} />
  if (path === '/terms') return <Legal page={legal.terms} />
  return <Home />
}
