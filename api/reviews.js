import { query } from './_db.js'

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await query('select id, name, rating, message, created_at from reviews where approved order by created_at desc limit 500')
      return res.status(200).json(rows)
    }
    if (req.method === 'POST') {
      const name = String(req.body?.name ?? '').trim()
      const message = String(req.body?.message ?? '').trim()
      const rating = Number(req.body?.rating)
      if (name.length < 2 || name.length > 60 || message.length < 10 || message.length > 600 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Please check your details.' })
      }
      // stops a spam flood from filling the database
      const [{ count }] = await query('select count(*)::int as count from reviews where not approved')
      if (count >= 200) return res.status(429).json({ error: 'Please try again later.' })
      await query('insert into reviews (name, rating, message) values ($1, $2, $3)', [name, rating, message])
      return res.status(201).json({ ok: true })
    }
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Something went wrong.' })
  }
}
