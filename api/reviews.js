import { createHash } from 'node:crypto'
import { query } from './_db.js'

// counts reviews per visitor without storing their IP address as it is
async function tooMany(req) {
  const ip = String(req.headers['x-real-ip'] ?? req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()
  const visitor = createHash('sha256').update(`${process.env.ADMIN_PASSWORD}:${ip}`).digest('hex')
  await query("delete from review_limits where since < now() - interval '1 hour'")
  const [{ hits }] = await query('insert into review_limits (visitor) values ($1) on conflict (visitor) do update set hits = review_limits.hits + 1 returning hits', [visitor])
  return hits > 3
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await query('select id, name, message, created_at from reviews where approved order by created_at desc limit 500')
      return res.status(200).json(rows)
    }
    if (req.method === 'POST') {
      const name = String(req.body?.name ?? '').trim()
      const message = String(req.body?.message ?? '').trim()
      if (name.length < 2 || name.length > 60 || message.length < 10 || message.length > 600) {
        return res.status(400).json({ error: 'Please check your details.' })
      }
      if (await tooMany(req)) return res.status(429).json({ error: 'Please try again later.' })
      // stops a spam flood from filling the database
      const [{ count }] = await query('select count(*)::int as count from reviews where not approved')
      if (count >= 200) return res.status(429).json({ error: 'Please try again later.' })
      await query('insert into reviews (name, message) values ($1, $2)', [name, message])
      return res.status(201).json({ ok: true })
    }
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Something went wrong.' })
  }
}
