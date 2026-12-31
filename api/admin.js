import { createHash, timingSafeEqual } from 'node:crypto'
import { query } from './_db.js'

const hash = (v) => createHash('sha256').update(v).digest()

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const secret = process.env.ADMIN_PASSWORD
  if (!secret || secret.length < 8) return res.status(503).json({ error: 'Set ADMIN_PASSWORD (8 characters or more) in Vercel.' })

  const given = String(req.headers.authorization ?? '').replace(/^Bearer /, '')
  if (!timingSafeEqual(hash(given), hash(encodeURIComponent(secret)))) {
    await new Promise((r) => setTimeout(r, 1000)) // slows password guessing
    return res.status(401).json({ error: 'Wrong password.' })
  }

  try {
    if (req.method === 'GET') {
      return res.status(200).json(await query('select id, name, message, approved, created_at from reviews order by approved, created_at desc limit 300'))
    }
    if (req.method === 'PUT') {
      const content = req.body?.content
      const json = JSON.stringify(content ?? null)
      if (!content || typeof content !== 'object' || Array.isArray(content) || json.length > 100000) {
        return res.status(400).json({ error: 'That content is empty or too large.' })
      }
      await query('insert into site_content (id, data) values (1, $1::jsonb) on conflict (id) do update set data = excluded.data, updated_at = now()', [json])
      return res.status(200).json({ ok: true })
    }
    if (req.method === 'POST') {
      const image = String(req.body?.image ?? '')
      const caption = String(req.body?.caption ?? '').trim().slice(0, 80)
      const thumb = String(req.body?.thumb ?? '')
      // "/9j/" is how every JPEG starts in base64
      const isJpeg = (s, max) => s.startsWith('/9j/') && s.length <= max && /^[A-Za-z0-9+/]+=*$/.test(s)
      if (!isJpeg(image, 1500000) || !isJpeg(thumb, 300000)) {
        return res.status(400).json({ error: 'That photo could not be used.' })
      }
      const [{ count }] = await query('select count(*)::int as count from gallery')
      if (count >= 300) return res.status(400).json({ error: 'The gallery is full. Delete some photos first.' })
      await query('insert into gallery (caption, image, thumb) values ($1, $2, $3)', [caption, image, thumb])
      return res.status(201).json({ ok: true })
    }
    if (req.method === 'DELETE' && req.body?.photo !== undefined) {
      const photo = Number(req.body.photo)
      if (!Number.isSafeInteger(photo)) return res.status(400).json({ error: 'Missing photo.' })
      await query('delete from gallery where id = $1', [photo])
      return res.status(200).json({ ok: true })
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
