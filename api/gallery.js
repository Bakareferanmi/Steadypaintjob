import { query } from './_db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  try {
    // /api/gallery?id=3 sends one photo, /api/gallery sends the list
    if (req.query?.id !== undefined) {
      const id = Number(req.query.id)
      if (!Number.isSafeInteger(id)) return res.status(400).json({ error: 'Missing photo.' })
      // older photos have no thumbnail, so they fall back to the full photo
      const column = req.query.size === 'thumb' ? 'coalesce(thumb, image)' : 'image'
      const [row] = await query(`select ${column} as image from gallery where id = $1`, [id])
      if (!row) return res.status(404).json({ error: 'Photo not found.' })
      res.setHeader('Content-Type', 'image/jpeg')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400')
      return res.status(200).send(Buffer.from(row.image, 'base64'))
    }
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json(await query('select id, caption from gallery order by created_at desc, id desc limit 300'))
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Something went wrong.' })
  }
}
