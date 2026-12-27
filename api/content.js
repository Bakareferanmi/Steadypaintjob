import { query } from './_db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const [row] = await query('select data from site_content where id = 1')
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json(row?.data ?? {})
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Something went wrong.' })
  }
}
