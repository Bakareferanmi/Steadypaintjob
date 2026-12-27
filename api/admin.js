import { createHash, timingSafeEqual } from 'node:crypto'
import { query } from './_db.js'

const hash = (v) => createHash('sha256').update(v).digest()

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const secret = process.env.ADMIN_PASSWORD
  if (!secret || secret.length < 12) return res.status(503).json({ error: 'Set ADMIN_PASSWORD (12 characters or more) in Vercel.' })

  const given = String(req.headers.authorization ?? '').replace(/^Bearer /, '')
  if (!timingSafeEqual(hash(given), hash(encodeURIComponent(secret)))) {
    await new Promise((r) => setTimeout(r, 1000)) // slows password guessing
    return res.status(401).json({ error: 'Wrong password.' })
  }

  try {
    if (req.method === 'GET') {
      return res.status(200).json(await query('select id, name, rating, message, approved, created_at from reviews order by approved, created_at desc limit 300'))
    }
    const id = Number(req.body?.id)
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Missing review.' })
    if (req.method === 'PATCH') {
      await query('update reviews set approved = $1 where id = $2', [req.body.approved === true, id])
      return res.status(200).json({ ok: true })
    }
    if (req.method === 'DELETE') {
      await query('delete from reviews where id = $1', [id])
      return res.status(200).json({ ok: true })
    }
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Database error. Check DATABASE_URL.' })
  }
}
