import { useEffect, useState } from 'react'

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

// The section stays hidden until both Supabase values are set
export const reviewsOn = Boolean(URL_ && KEY)

export default function Reviews() {
  const [list, setList] = useState([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    fetch(`${URL_}/rest/v1/reviews?select=id,name,rating,message&approved=eq.true&order=created_at.desc&limit=12`, { headers: { apikey: KEY } })
      .then((r) => (r.ok ? r.json() : []))
      .then(setList)
      .catch(() => {})
  }, [])

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (data.get('website')) return // spam trap: real visitors never see this field
    setStatus('Sending…')
    try {
      const res = await fetch(`${URL_}/rest/v1/reviews`, {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          name: data.get('name').trim(),
          rating: Number(data.get('rating')),
          message: data.get('message').trim()
        })
      })
      if (!res.ok) throw new Error()
      form.reset()
      setStatus('Thank you. Your review will appear once it has been checked.')
    } catch {
      setStatus('Sorry, that did not send. Please try again.')
    }
  }

  return (
    <section id="reviews" className="reviews">
      <h2>Reviews</h2>
      {list.length > 0 && (
        <div className="grid">
          {list.map((r) => (
            <blockquote key={r.id}>
              <div className="stars" role="img" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
              <p>{r.message}</p>
              <cite>{r.name}</cite>
            </blockquote>
          ))}
        </div>
      )}
      <form onSubmit={submit}>
        <h3>Leave a review</h3>
        <label>Your name<input name="name" required minLength={2} maxLength={60} /></label>
        <label>Rating
          <select name="rating" required defaultValue="">
            <option value="" disabled>Choose a rating</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
          </select>
        </label>
        <label>Your review<textarea name="message" rows={4} required minLength={10} maxLength={600} /></label>
        <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <p className="note">Your name and review may be shown on this website. See our <a href="/privacy">privacy policy</a>.</p>
        <button className="btn">Send review</button>
        <p role="status">{status}</p>
      </form>
    </section>
  )
}
