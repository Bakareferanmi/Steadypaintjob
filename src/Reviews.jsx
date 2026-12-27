import { useEffect, useState } from 'react'

export default function Reviews({ text }) {
  const [list, setList] = useState(null)
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(6)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    // the section stays hidden until the database answers
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((rows) => Array.isArray(rows) && setList(rows))
      .catch(() => {})
  }, [])

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (data.get('website')) return // spam trap: real visitors never see this field
    setSending(true)
    setStatus('')
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.get('name').trim(), message: data.get('message').trim() })
      })
      if (!res.ok) throw new Error()
      form.reset()
      setOpen(false)
      setStatus('Thank you. Your review will appear once it has been checked.')
    } catch {
      setStatus('Sorry, that did not send. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (!list) return null

  return (
    <section id="reviews" className="reviews">
      <div className="reviews-head">
        <div>
          <h2>{text.heading}</h2>
          {list.length > 0 ? (
            <p className="summary">{list.length} {list.length === 1 ? 'review' : 'reviews'}</p>
          ) : (
            <p className="summary">No reviews yet. Be the first to leave one.</p>
          )}
        </div>
        <button className="btn" aria-expanded={open} onClick={() => { setOpen(!open); setStatus('') }}>
          {open ? 'Close' : 'Write a review'}
        </button>
      </div>

      <p role="status" className="status">{status}</p>

      {open && (
        <form onSubmit={submit} className="rise">
          <h3>{text.formHeading}</h3>
          <label>Your name<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
          <label>Your review<textarea name="message" rows={4} required minLength={10} maxLength={600} /></label>
          <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <p className="note">Your name and review may be shown on this website. See our <a href="/privacy">privacy policy</a>.</p>
          <button className="btn" disabled={sending}>{sending ? 'Sending…' : 'Send review'}</button>
        </form>
      )}

      {list.length > 0 && (
        <div className="grid">
          {list.slice(0, shown).map((r) => (
            <blockquote key={r.id}>
              <p>{r.message}</p>
              <footer>
                <span className="avatar" aria-hidden="true">{[...r.name][0].toUpperCase()}</span>
                <span>
                  <cite>{r.name}</cite>
                  {r.created_at && <small>{new Date(r.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</small>}
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      )}
      {list.length > shown && <button className="more" onClick={() => setShown(shown + 6)}>Show more reviews</button>}
    </section>
  )
}
